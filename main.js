// client/js/main.js
// Arranque do jogo Phaser. As cenas são carregadas por index.html antes deste
// ficheiro, pelo que já existem em window.* quando chegamos aqui.

window.addEventListener("load", () => {
  const config = {
    type: Phaser.AUTO,
    width: 960,
    height: 540,
    parent: "game",
    pixelArt: true,
    backgroundColor: "#14161a",
    physics: {
      default: "arcade",
      arcade: { gravity: { y: 0 }, debug: false },
    },
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [
      BootScene,
      MenuScene,
      PlayMenuScene,
      CreateRoomScene,
      SearchRoomScene,
      CodeRoomScene,
      GameScene,
    ],
  };

  window.game = new Phaser.Game(config);
});
