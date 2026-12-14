// schemas/GameState.js
// Schema de rede (Colyseus @colyseus/schema) + forma do Save/Load em JSON
// + verificação de classes únicas na sala.
//
// Troll mode nota: isto é o ficheiro que impede dois jogadores de aparecerem
// com "Martelo Cinético + Escudo" ao mesmo tempo e um deles ficar ofendido.

const { Schema, type, MapSchema, ArraySchema } = require("@colyseus/schema");

// ---- Catálogo de arsenal (ver BALANCE.md para a matemática) ----
const WEAPON_CATALOG = {
  lamina_energia: { dano: 15, ataquesPorSegundo: 4.0, alcance: 1.2 },
  serra_circular: { dano: 20, ataquesPorSegundo: 3.0, alcance: 1.8 },
  martelo_cinetico: { dano: 60, ataquesPorSegundo: 1.0, alcance: 1.0 },
  arma_plasma: { dano: 12, ataquesPorSegundo: 5.0, alcance: 6.0 },
  canhao_sonico: { dano: 90, ataquesPorSegundo: 0.667, alcance: 10.0 },
  escudo_pulso: { dano: 30, ataquesPorSegundo: 2.0, alcance: 0.5 },
};

const K_DPS = 60;
const TOLERANCIA = 0.5;

function validarArma(weaponId) {
  const arma = WEAPON_CATALOG[weaponId];
  if (!arma) throw new Error(`Arma desconhecida: ${weaponId}`);
  const dps = arma.dano * arma.ataquesPorSegundo;
  if (Math.abs(dps - K_DPS) > TOLERANCIA) {
    throw new Error(`${weaponId} furou o Power Budget: DPS=${dps}`);
  }
  return true;
}

// ---- Estado de rede (sincronizado automaticamente pelo Colyseus) ----

class ClassLoadout extends Schema {}
type("string")(ClassLoadout.prototype, "weaponId");
type("string")(ClassLoadout.prototype, "abilityId");

class Player extends Schema {}
type("string")(Player.prototype, "sessionId");
type("string")(Player.prototype, "displayName");
type("number")(Player.prototype, "x");
type("number")(Player.prototype, "y");
type("number")(Player.prototype, "hp");
type("boolean")(Player.prototype, "facingRight");
type(ClassLoadout)(Player.prototype, "loadout");

class Enemy extends Schema {}
type("string")(Enemy.prototype, "enemyType"); // "drone" | "elite" | "boss"
type("number")(Enemy.prototype, "x");
type("number")(Enemy.prototype, "y");
type("number")(Enemy.prototype, "hp");
type("number")(Enemy.prototype, "phase"); // para bosses multi-fase

class GameState extends Schema {}
type({ map: Player })(GameState.prototype, "players");
type({ map: Enemy })(GameState.prototype, "enemies");
type("string")(GameState.prototype, "mapId");
type("number")(GameState.prototype, "waveIndex");
type("boolean")(GameState.prototype, "bossActive");
type("boolean")(GameState.prototype, "pvpMode");

// ---- Forma do Save/Load (persistência da sala em disco/DB) ----
// Exemplo de payload gravado quando a sala fica vazia:
const EXAMPLE_SAVE_JSON = {
  roomId: "AB3F7Q",
  mapId: "setor_industrial_03",
  waveIndex: 4,
  bossActive: false,
  savedAt: "2026-12-11T18:46:00.000Z",
  players: [
    {
      sessionId: "player-uuid-1",
      displayName: "Convidado_742",
      lastX: 512,
      lastY: 128,
      hp: 85,
      loadout: { weaponId: "serra_circular", abilityId: "dash_duplo" },
    },
    {
      sessionId: "player-uuid-2",
      displayName: "Convidado_118",
      lastX: 480,
      lastY: 128,
      hp: 100,
      loadout: { weaponId: "canhao_sonico", abilityId: "escudo_energia" },
    },
  ],
  enemies: [
    { enemyType: "elite", x: 900, y: 128, hp: 340 },
    { enemyType: "drone", x: 950, y: 128, hp: 40 },
  ],
};

// ---- Regra de Unicidade de Classe na Sala ----
function isLoadoutAvailable(roomPlayers, weaponId, abilityId, excludeSessionId = null) {
  for (const [sessionId, player] of Object.entries(roomPlayers)) {
    if (sessionId === excludeSessionId) continue;
    if (player.loadout.weaponId === weaponId && player.loadout.abilityId === abilityId) {
      return false; // combinação idêntica já existe na sala
    }
  }
  return true;
}

module.exports = {
  GameState,
  Player,
  Enemy,
  ClassLoadout,
  WEAPON_CATALOG,
  K_DPS,
  validarArma,
  EXAMPLE_SAVE_JSON,
  isLoadoutAvailable,
};
