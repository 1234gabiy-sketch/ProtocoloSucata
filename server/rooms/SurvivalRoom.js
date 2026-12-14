// server/rooms/SurvivalRoom.js
// A sala autoritativa. O cliente propõe, o servidor dispõe.
// Troll mode: se o cliente disser "fiz 9999 de dano", o servidor ri-se e ignora.

const { Room } = require("colyseus");
const fs = require("fs");
const path = require("path");
const {
  GameState,
  Player,
  Enemy,
  validarArma,
  isLoadoutAvailable,
} = require("../../schemas/GameState");

const SAVE_DIR = path.join(__dirname, "..", "..", ".saves");
if (!fs.existsSync(SAVE_DIR)) fs.mkdirSync(SAVE_DIR, { recursive: true });

class SurvivalRoom extends Room {
  // maxClients é só um default; o "Criar Sala" pode sobrepor via options.maxPlayers
  maxClients = 4;

  onCreate(options) {
    this.setState(new GameState());
    this.state.mapId = options.mapId || "setor_industrial_01";
    this.state.waveIndex = 0;
    this.state.bossActive = false;
    this.state.pvpMode = !!options.pvpMode;

    if (options.maxPlayers) this.maxClients = options.maxPlayers;
    this.setPrivate(!!options.isPrivate);

    // Código de Sala: usa o roomId do Colyseus (já é alfanumérico e único)
    console.log(`[SurvivalRoom] Sala criada. Código: ${this.roomId}`);

    // Retomar save existente, se pedido na criação ("Criar Sala" com loadSaveId)
    if (options.loadSaveId) {
      this.loadFromDisk(options.loadSaveId);
    }

    // Loop de simulação (ritmo "frenético" — tick alto, 20Hz é razoável para side-scroller 2D)
    this.setSimulationInterval(() => this.update(1000 / 20), 1000 / 20);

    // ---- Mensagens do cliente ----

    this.onMessage("move", (client, { x, y, facingRight }) => {
      const player = this.state.players.get(client.sessionId);
      if (!player) return;
      // (validação de velocidade máxima/anti-cheat ficaria aqui)
      player.x = x;
      player.y = y;
      player.facingRight = facingRight;
    });

    this.onMessage("chooseLoadout", (client, { weaponId, abilityId }) => {
      const player = this.state.players.get(client.sessionId);
      if (!player) return;

      try {
        validarArma(weaponId); // garante que a arma respeita o Power Budget (BALANCE.md)
      } catch (err) {
        client.send("loadoutRejected", { reason: err.message });
        return;
      }

      const available = isLoadoutAvailable(
        this._playersAsPlainMap(),
        weaponId,
        abilityId,
        client.sessionId
      );

      if (!available) {
        client.send("loadoutRejected", {
          reason: "Essa combinação de arma+habilidade já está em uso nesta sala. Varia qualquer coisa.",
        });
        return;
      }

      player.loadout.weaponId = weaponId;
      player.loadout.abilityId = abilityId;
      client.send("loadoutAccepted", { weaponId, abilityId });
    });

    this.onMessage("attack", (client, payload) => {
      const player = this.state.players.get(client.sessionId);
      if (!player) return;
      this.resolveAttack(player, payload);
    });
  }

  onJoin(client, options) {
    const player = new Player();
    player.sessionId = client.sessionId;
    player.displayName = options.displayName || `Convidado_${Math.floor(Math.random() * 999)}`;
    player.x = 100;
    player.y = 128;
    player.hp = 100;
    player.facingRight = true;
    this.state.players.set(client.sessionId, player);

    console.log(`[SurvivalRoom ${this.roomId}] ${player.displayName} entrou.`);
  }

  async onLeave(client, consented) {
    const player = this.state.players.get(client.sessionId);
    if (player) {
      // mantém o estado por um curto período para permitir reconexão (queda de rede)
      try {
        if (!consented) {
          await this.allowReconnection(client, 30);
          console.log(`[SurvivalRoom ${this.roomId}] ${player.displayName} reconectou.`);
          return;
        }
      } catch (e) {
        // tempo esgotado, remove definitivamente
      }
      this.state.players.delete(client.sessionId);
    }

    // Se a sala ficou vazia, guarda progresso e permite retomar mais tarde
    if (this.state.players.size === 0) {
      this.saveToDisk();
    }
  }

  update(deltaMs) {
    // placeholder do loop de IA/spawning (drones, elites, boss de mapa).
    // Em implementação completa: spawn de ondas, pathing de inimigos,
    // telegraphs de bullet-hell do boss, colisões, etc.
  }

  resolveAttack(player, payload) {
    // O servidor recalcula dano a partir do catálogo (GameState.WEAPON_CATALOG),
    // nunca confia no valor que o cliente envia. Isto é o que torna "zero
    // pay-to-win" uma garantia técnica e não só uma promessa de marketing.
    const { WEAPON_CATALOG } = require("../../schemas/GameState");
    const arma = WEAPON_CATALOG[player.loadout.weaponId];
    if (!arma) return;

    // Alvo é um inimigo (drone/elite/boss) — sempre válido.
    const target = this.state.enemies.get(payload.targetId);
    if (target) {
      target.hp -= arma.dano;
      if (target.hp <= 0) {
        this.state.enemies.delete(payload.targetId);
      }
      return;
    }

    // Alvo é outro jogador — só é válido se a sala estiver em Modo PvP.
    if (!this.state.pvpMode) return;
    if (payload.targetId === player.sessionId) return; // não dá para te atingires a ti próprio

    const targetPlayer = this.state.players.get(payload.targetId);
    if (!targetPlayer) return;

    targetPlayer.hp = Math.max(0, targetPlayer.hp - arma.dano);
    if (targetPlayer.hp === 0) {
      // "Abatido" em PvP: reaparece com vida cheia na posição inicial.
      targetPlayer.hp = 100;
      targetPlayer.x = 100;
      targetPlayer.y = 128;
    }
  }

  _playersAsPlainMap() {
    const plain = {};
    this.state.players.forEach((player, sessionId) => {
      plain[sessionId] = { loadout: { weaponId: player.loadout.weaponId, abilityId: player.loadout.abilityId } };
    });
    return plain;
  }

  // ---- Persistência de Sessão (Save/Load por roomId) ----

  saveToDisk() {
    const save = {
      roomId: this.roomId,
      mapId: this.state.mapId,
      waveIndex: this.state.waveIndex,
      bossActive: this.state.bossActive,
      savedAt: new Date().toISOString(),
      players: [],
      enemies: [],
    };

    this.state.players.forEach((player) => {
      save.players.push({
        sessionId: player.sessionId,
        displayName: player.displayName,
        lastX: player.x,
        lastY: player.y,
        hp: player.hp,
        loadout: { weaponId: player.loadout.weaponId, abilityId: player.loadout.abilityId },
      });
    });

    this.state.enemies.forEach((enemy, enemyId) => {
      save.enemies.push({ enemyId, enemyType: enemy.enemyType, x: enemy.x, y: enemy.y, hp: enemy.hp });
    });

    const filePath = path.join(SAVE_DIR, `${this.roomId}.json`);
    fs.writeFileSync(filePath, JSON.stringify(save, null, 2));
    console.log(`[SurvivalRoom ${this.roomId}] Progresso guardado em ${filePath}`);
  }

  loadFromDisk(saveId) {
    const filePath = path.join(SAVE_DIR, `${saveId}.json`);
    if (!fs.existsSync(filePath)) {
      console.warn(`[SurvivalRoom] Save ${saveId} não encontrado, a começar do zero.`);
      return;
    }
    const save = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    this.state.mapId = save.mapId;
    this.state.waveIndex = save.waveIndex;
    this.state.bossActive = save.bossActive;

    save.enemies.forEach((e) => {
      const enemy = new Enemy();
      enemy.enemyType = e.enemyType;
      enemy.x = e.x;
      enemy.y = e.y;
      enemy.hp = e.hp;
      this.state.enemies.set(e.enemyId, enemy);
    });

    console.log(`[SurvivalRoom] Progresso retomado a partir de ${saveId}.`);
  }
}

module.exports = { SurvivalRoom };
