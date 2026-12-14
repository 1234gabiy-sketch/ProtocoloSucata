// client/js/scenes/PlayMenuScene.js
// Submenu "Jogar": Criar Sala / Procurar Sala / Código da Sala.

class PlayMenuScene extends Phaser.Scene {
  constructor() {
    super("PlayMenu");
  }

  create() {
    this.cameras.main.setBackgroundColor("#14161a");

    this.add
      .text(this.scale.width / 2, 60, "JOGAR", {
        fontFamily: "monospace",
        fontSize: "28px",
        color: "#2dd4e8",
      })
      .setOrigin(0.5);

    const opts = [
      { label: "CRIAR SALA", action: () => this.scene.start("CreateRoom") },
      { label: "PROCURAR SALA", action: () => this.scene.start("SearchRoom") },
      { label: "CÓDIGO DA SALA", action: () => this.scene.start("CodeRoom") },
    ];

    opts.forEach((o, i) => {
      const y = 170 + i * 80;
      const rect = this.add
        .rectangle(this.scale.width / 2, y, 300, 56, 0x3c424d)
        .setStrokeStyle(2, 0x848e9c)
        .setInteractive({ useHandCursor: true });
      this.add
        .text(this.scale.width / 2, y, o.label, {
          fontFamily: "monospace",
          fontSize: "18px",
          color: "#e8e8f0",
        })
        .setOrigin(0.5);
      rect.on("pointerover", () => rect.setFillStyle(0x2dd4e8));
      rect.on("pointerout", () => rect.setFillStyle(0x3c424d));
      rect.on("pointerdown", o.action);
    });

    const back = this.add
      .text(20, 20, "< voltar", {
        fontFamily: "monospace",
        fontSize: "14px",
        color: "#848e9c",
      })
      .setInteractive({ useHandCursor: true });
    back.on("pointerdown", () => this.scene.start("Menu"));
  }
}

window.PlayMenuScene = PlayMenuScene;
