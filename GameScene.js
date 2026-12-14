// client/js/scenes/GameScene.js
// A cena de combate em si: lê o estado sincronizado do Colyseus (Net.room.state)
// e desenha jogadores/inimigos. O movimento e os ataques são enviados ao
// servidor (que é quem decide o resultado — ver server/rooms/SurvivalRoom.js);
// aqui só se desenha o que o servidor confirmar.

class GameScene extends Phaser.Scene {
  constructor() {
    super("Game");
  }

  create() {
    this.room = Net.room;

    if (!this.room) {
      this.add
        .text(this.scale.width / 2, this.scale.height / 2, "Sem ligação à sala — a voltar ao menu...", {
          fontFamily: "monospace",
          color: "#e85858",
        })
        .setOrigin(0.5);
      this.time.delayedCall(1500, () => this.scene.start("Menu"));
      return;
    }

    this.playerSprites = new Map();
    this.enemySprites = new Map();

    const mapKey = "map_necropoledeaco";
    Placeholders.ensure(this, mapKey, {
      w: 960,
      h: 400,
      color: 0x1a1d22,
      border: 0x5c6472,
      label: "",
    });
    this.add.image(0, 0, mapKey).setOrigin(0, 0).setDisplaySize(this.scale.width, this.scale.height - 80);

    this.floorY = this.scale.height - 120;

    // ---- HUD ----
    this.add.rectangle(100, 30, 164, 20, 0x3c424d).setStrokeStyle(2, 0x14161a);
    this.hpBarFill = this.add.rectangle(22, 30, 156, 12, 0xe85858).setOrigin(0, 0.5);
    this.hpText = this.add.text(20, 46, "HP: 100", {
      fontFamily: "monospace",
      fontSize: "12px",
      color: "#e8e8f0",
    });
    this.add
      .text(this.scale.width - 20, 20, `Sala: ${this.room.id}`, {
        fontFamily: "monospace",
        fontSize: "14px",
        color: "#2dd4e8",
      })
      .setOrigin(1, 0);
    this.waveText = this.add
      .text(this.scale.width / 2, 20, "ONDA 1", {
        fontFamily: "monospace",
        fontSize: "16px",
        color: "#e85858",
      })
      .setOrigin(0.5, 0);

    if (this.room.state.pvpMode) {
      this.add
        .text(this.scale.width / 2, 40, "MODO PVP", {
          fontFamily: "monospace",
          fontSize: "12px",
          color: "#ffb347",
        })
        .setOrigin(0.5, 0);
    }

    this.keys = this.input.keyboard.addKeys("W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE");
    this.lastSentAt = 0;

    this.input.on("pointerdown", () => this.attackNearest());
    this.input.keyboard.on("keydown-SPACE", () => this.attackNearest());

    this.room.onLeave(() => {
      this.scene.start("Menu");
    });

    const backBtn = this.add
      .text(20, this.scale.height - 24, "< sair da sala", {
        fontFamily: "monospace",
        fontSize: "12px",
        color: "#848e9c",
      })
      .setInteractive({ useHandCursor: true });
    backBtn.on("pointerdown", () => {
      Net.leave();
      this.scene.start("Menu");
    });
  }

  attackNearest() {
    if (!this.room) return;
    const me = this.room.state.players.get(this.room.sessionId);
    if (!me) return;

    let nearestId = null;
    let nearestDist = Infinity;
    this.room.state.enemies.forEach((enemy, id) => {
      const d = Phaser.Math.Distance.Between(me.x, me.y, enemy.x, enemy.y);
      if (d < nearestDist) {
        nearestDist = d;
        nearestId = id;
      }
    });

    // Em modo PvP, outros jogadores também contam como alvos válidos.
    if (this.room.state.pvpMode) {
      this.room.state.players.forEach((p, sessionId) => {
        if (sessionId === this.room.sessionId) return;
        const d = Phaser.Math.Distance.Between(me.x, me.y, p.x, p.y);
        if (d < nearestDist) {
          nearestDist = d;
          nearestId = sessionId;
        }
      });
    }

    if (nearestId && nearestDist < 80) {
      this.room.send("attack", { targetId: nearestId });
    }
  }

  update(time, delta) {
    if (!this.room || !this.room.state) return;

    const me = this.room.state.players.get(this.room.sessionId);
    if (me) {
      let dx = 0;
      let dy = 0;
      if (this.keys.A.isDown || this.keys.LEFT.isDown) dx -= 1;
      if (this.keys.D.isDown || this.keys.RIGHT.isDown) dx += 1;
      if (this.keys.W.isDown || this.keys.UP.isDown) dy -= 1;
      if (this.keys.S.isDown || this.keys.DOWN.isDown) dy += 1;

      if (dx !== 0 || dy !== 0) {
        const speed = 2.5 * (delta / 16.67);
        const newX = Phaser.Math.Clamp(me.x + dx * speed, 20, this.scale.width - 20);
        const newY = Phaser.Math.Clamp(me.y + dy * speed, this.floorY - 60, this.floorY);
        const facingRight = dx >= 0;

        if (time - this.lastSentAt > 40) {
          this.room.send("move", { x: newX, y: newY, facingRight });
          this.lastSentAt = time;
        }
      }
    }

    this.syncSprites();
  }

  syncSprites() {
    const seenPlayers = new Set();
    this.room.state.players.forEach((p, sessionId) => {
      seenPlayers.add(sessionId);
      let entry = this.playerSprites.get(sessionId);
      if (!entry) {
        const isMe = sessionId === this.room.sessionId;
        const key = Placeholders.ensure(this, isMe ? "player_me" : "player_other", {
          w: 32,
          h: 48,
          color: isMe ? 0x2dd4e8 : 0xffb347,
          border: 0x14161a,
        });
        const sprite = this.add.image(p.x, p.y, key);
        const label = this.add
          .text(p.x, p.y - 32, p.displayName, { fontFamily: "monospace", fontSize: "10px", color: "#e8e8f0" })
          .setOrigin(0.5);
        const hp = this.add
          .text(p.x, p.y - 20, `${p.hp}`, { fontFamily: "monospace", fontSize: "10px", color: "#e85858" })
          .setOrigin(0.5);
        entry = { sprite, label, hp };
        this.playerSprites.set(sessionId, entry);
      }

      entry.sprite.setPosition(p.x, p.y);
      entry.sprite.setFlipX(!p.facingRight);
      entry.label.setPosition(p.x, p.y - 32);
      entry.hp.setPosition(p.x, p.y - 20).setText(`${Math.round(p.hp)}`);

      if (sessionId === this.room.sessionId) {
        this.hpBarFill.width = Math.max(0, 156 * (p.hp / 100));
        this.hpText.setText(`HP: ${Math.round(p.hp)}`);
      }
    });

    this.playerSprites.forEach((entry, sessionId) => {
      if (!seenPlayers.has(sessionId)) {
        entry.sprite.destroy();
        entry.label.destroy();
        entry.hp.destroy();
        this.playerSprites.delete(sessionId);
      }
    });

    const seenEnemies = new Set();
    this.room.state.enemies.forEach((e, enemyId) => {
      seenEnemies.add(enemyId);
      let entry = this.enemySprites.get(enemyId);
      if (!entry) {
        const colorByType = { drone: 0xffb347, elite: 0xe85858, boss: 0x9b6fd1 };
        const sizeByType = { drone: 24, elite: 32, boss: 64 };
        const size = sizeByType[e.enemyType] || 24;
        const key = Placeholders.ensure(this, `enemy_${e.enemyType}`, {
          w: size,
          h: size,
          color: colorByType[e.enemyType] || 0xe85858,
          border: 0x14161a,
        });
        const sprite = this.add.image(e.x, e.y, key);
        const hp = this.add
          .text(e.x, e.y - size / 2 - 10, `${e.hp}`, { fontFamily: "monospace", fontSize: "10px", color: "#e85858" })
          .setOrigin(0.5);
        entry = { sprite, hp };
        this.enemySprites.set(enemyId, entry);
      }

      entry.sprite.setPosition(e.x, e.y);
      entry.hp.setPosition(e.x, e.y - 30).setText(`${Math.round(e.hp)}`);
    });

    this.enemySprites.forEach((entry, enemyId) => {
      if (!seenEnemies.has(enemyId)) {
        entry.sprite.destroy();
        entry.hp.destroy();
        this.enemySprites.delete(enemyId);
      }
    });
  }
}

window.GameScene = GameScene;
