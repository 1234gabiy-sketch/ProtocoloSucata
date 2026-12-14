// client/js/scenes/BootScene.js
// Tenta carregar toda a arte real (exportada do Pixelwright) a partir de
// client/assets/. Um ficheiro em falta não trava o jogo: continua sem ele e
// as outras cenas pedem um placeholder a Placeholders.ensure() quando
// precisam dessa chave. Ver client/assets/README.md para onde cada ficheiro
// exportado deve ser colocado.

const CHARACTER_KEYS = [
  "mechpilotbase",
  "mechpilotcarmesim",
  "mechpilottoxico",
  "mechpilotdourado",
  "mechpilotserra",
  "mechpilotplasma",
  "dronehostil",
  "elitehostil",
  "bossguardiaocoveiro",
  "bossenxamerainha",
  "bosskrakenmecanico",
  "bosscapitaocorrosao",
  "bossdjapocalipse",
  "bosssentinelaholografica",
  "bossfornalhatita",
  "bossmegalomechprime",
];

const MAP_KEYS = ["necropoledeaco", "portosintetico", "distritoneon", "fundicaoterminal"];

const UI_KEYS = [
  "uipainelmenu",
  "uibotoes",
  "uibarravida",
  "uimolduraslot",
  "uilogotitulo",
  "uipaineljogar",
  "uipainelsala",
  "uipainelprocurarsala",
  "uipainelinserircodigo",
  "uiiconemunicao",
  "uiindicadoronda",
];

class BootScene extends Phaser.Scene {
  constructor() {
    super("Boot");
  }

  preload() {
    const { width, height } = this.scale;
    const bg = this.add.rectangle(width / 2, height / 2, 420, 28, 0x14161a).setStrokeStyle(2, 0x5c6472);
    const bar = this.add.graphics();
    const label = this.add
      .text(width / 2, height / 2 - 30, "A carregar MEGALOMECH...", {
        fontFamily: "monospace",
        fontSize: "14px",
        color: "#848e9c",
      })
      .setOrigin(0.5);

    this.load.on("progress", (v) => {
      bar.clear();
      bar.fillStyle(0x2dd4e8, 1);
      bar.fillRect(width / 2 - 200, height / 2 - 10, 400 * v, 20);
    });

    this.load.on("loaderror", (file) => {
      console.warn("[Boot] em falta (fica com placeholder):", file.key);
    });

    CHARACTER_KEYS.forEach((key) => {
      this.load.atlas(key, `assets/characters/${key}.png`, `assets/characters/${key}.json`);
    });

    MAP_KEYS.forEach((key) => {
      this.load.image(`map_${key}`, `assets/maps/${key}.png`);
    });

    UI_KEYS.forEach((key) => {
      this.load.image(key, `assets/ui/${key}.png`);
    });
  }

  create() {
    this.scene.start("Menu");
  }
}

window.BootScene = BootScene;
