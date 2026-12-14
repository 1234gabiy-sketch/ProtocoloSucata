// client/js/placeholders.js
// Gera uma textura de substituição (retângulo colorido com contorno) quando
// a arte pixel-art real (exportada do Pixelwright) ainda não está em
// client/assets/. Assim que os ficheiros reais forem lá colocados com os
// mesmos nomes de chave, o BootScene passa a usá-los automaticamente e isto
// deixa de ser chamado para essa chave.

const Placeholders = {
  ensure(scene, key, opts = {}) {
    if (scene.textures.exists(key)) return key;

    const {
      w = 48,
      h = 48,
      color = 0x3c424d,
      border = 0x848e9c,
      label = "",
    } = opts;

    const g = scene.add.graphics();
    g.fillStyle(color, 1).fillRect(0, 0, w, h);
    g.lineStyle(2, border, 1).strokeRect(1, 1, w - 2, h - 2);

    if (label) {
      const fontSize = Math.max(7, Math.floor((w - 4) / Math.max(1, label.length)));
      const txt = scene.add.text(w / 2, h / 2, label, {
        fontFamily: "monospace",
        fontSize: fontSize + "px",
        color: "#e8e8f0",
      }).setOrigin(0.5);

      const rt = scene.add.renderTexture(0, 0, w, h).setVisible(false);
      g.setVisible(false);
      txt.setVisible(false);
      rt.draw(g, 0, 0);
      rt.draw(txt, w / 2, h / 2);
      rt.saveTexture(key);

      txt.destroy();
      g.destroy();
      rt.destroy();
    } else {
      g.generateTexture(key, w, h);
      g.destroy();
    }

    return key;
  },
};

window.Placeholders = Placeholders;
