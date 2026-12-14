// client/js/scenes/CodeRoomScene.js — entrar diretamente com o código da sala.

class CodeRoomScene extends Phaser.Scene {
  constructor() {
    super("CodeRoom");
  }

  create() {
    this.cameras.main.setBackgroundColor("#14161a");
    this.add
      .text(this.scale.width / 2, 40, "CÓDIGO DA SALA", {
        fontFamily: "monospace",
        fontSize: "22px",
        color: "#2dd4e8",
      })
      .setOrigin(0.5);

    const overlay = document.getElementById("ui-overlay");
    overlay.classList.add("active");
    overlay.innerHTML = `
      <div class="ui-panel">
        <h2>INSERIR CÓDIGO</h2>
        <input id="code-input" type="text" maxlength="9" placeholder="A1B2C3"
          style="text-transform:uppercase; letter-spacing:4px; text-align:center;" />
        <button class="ui-btn" id="code-submit">ENTRAR</button>
        <button class="ui-btn danger" id="code-cancel">VOLTAR</button>
        <div class="ui-error" id="code-error"></div>
      </div>
    `;

    const close = () => {
      overlay.classList.remove("active");
      overlay.innerHTML = "";
    };

    const input = document.getElementById("code-input");
    input.focus();
    input.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter") document.getElementById("code-submit").click();
    });

    document.getElementById("code-submit").onclick = async () => {
      const code = input.value.trim().toUpperCase();
      const errEl = document.getElementById("code-error");
      if (!code) {
        errEl.textContent = "Escreve um código.";
        return;
      }
      errEl.textContent = "A entrar...";
      try {
        const room = await Net.joinByCode(code);
        close();
        this.scene.start("Game", { roomCode: room.id });
      } catch (e) {
        errEl.textContent = "Sala não encontrada ou cheia.";
      }
    };

    document.getElementById("code-cancel").onclick = () => {
      close();
      this.scene.start("PlayMenu");
    };

    this.events.on("shutdown", close);
  }
}

window.CodeRoomScene = CodeRoomScene;
