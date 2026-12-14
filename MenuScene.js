// client/js/scenes/MenuScene.js — Menu principal: Jogar / Opções / Sair

class MenuScene extends Phaser.Scene {
  constructor() {
    super("Menu");
  }

  create() {
    this.cameras.main.setBackgroundColor("#14161a");

    Placeholders.ensure(this, "uilogotitulo", {
      w: 256,
      h: 64,
      color: 0x262a31,
      border: 0x2dd4e8,
      label: "MEGALOMECH",
    });
    this.add.image(this.scale.width / 2, 110, "uilogotitulo").setScale(1.4);
    this.add
      .text(this.scale.width / 2, 160, "PROTOCOLO SUCATA", {
        fontFamily: "monospace",
        fontSize: "14px",
        color: "#2dd4e8",
      })
      .setOrigin(0.5);

    const buttons = [
      { label: "JOGAR", action: () => this.scene.start("PlayMenu") },
      { label: "OPÇÕES", action: () => this.showNotice("Opções: em breve (volume, controlos).") },
      { label: "SAIR", action: () => this.showNotice("Podes só fechar o separador — o robô não se chateia.") },
    ];

    buttons.forEach((btn, i) => {
      const y = 260 + i * 60;
      const rect = this.add
        .rectangle(this.scale.width / 2, y, 220, 44, 0x3c424d)
        .setStrokeStyle(2, 0x848e9c)
        .setInteractive({ useHandCursor: true });
      this.add
        .text(this.scale.width / 2, y, btn.label, {
          fontFamily: "monospace",
          fontSize: "20px",
          color: "#e8e8f0",
        })
        .setOrigin(0.5);
      rect.on("pointerover", () => rect.setFillStyle(0x2dd4e8));
      rect.on("pointerout", () => rect.setFillStyle(0x3c424d));
      rect.on("pointerdown", btn.action);
    });

    this.infoText = this.add
      .text(this.scale.width / 2, 480, "", {
        fontFamily: "monospace",
        fontSize: "12px",
        color: "#848e9c",
      })
      .setOrigin(0.5);
  }

  showNotice(text) {
    this.infoText.setText(text);
  }
}

window.MenuScene = MenuScene;
