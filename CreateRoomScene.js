// client/js/scenes/CreateRoomScene.js — formulário de "Criar Sala".
// Usa o #ui-overlay em HTML (definido em index.html/style.css) para o
// formulário em si; o Phaser só desenha o fundo/título.

class CreateRoomScene extends Phaser.Scene {
  constructor() {
    super("CreateRoom");
  }

  create() {
    this.cameras.main.setBackgroundColor("#14161a");
    this.add
      .text(this.scale.width / 2, 40, "CRIAR SALA", {
        fontFamily: "monospace",
        fontSize: "24px",
        color: "#2dd4e8",
      })
      .setOrigin(0.5);

    const overlay = document.getElementById("ui-overlay");
    overlay.classList.add("active");
    overlay.innerHTML = `
      <div class="ui-panel">
        <h2>CRIAR SALA</h2>
        <label>Nome
          <input id="cr-name" type="text" maxlength="16" placeholder="A minha sala" />
        </label>
        <label>Jogadores máx.
          <select id="cr-max">
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4" selected>4</option>
          </select>
        </label>
        <label><input id="cr-private" type="checkbox" /> Sala privada (não aparece em Procurar Sala)</label>
        <label><input id="cr-pvp" type="checkbox" /> Modo PvP (jogadores podem atacar-se uns aos outros)</label>
        <button class="ui-btn" id="cr-submit">CRIAR</button>
        <button class="ui-btn danger" id="cr-cancel">VOLTAR</button>
        <div class="ui-error" id="cr-error"></div>
      </div>
    `;

    const close = () => {
      overlay.classList.remove("active");
      overlay.innerHTML = "";
    };

    document.getElementById("cr-cancel").onclick = () => {
      close();
      this.scene.start("PlayMenu");
    };

    document.getElementById("cr-submit").onclick = async () => {
      const name = document.getElementById("cr-name").value || "Sala sem nome";
      const maxPlayers = parseInt(document.getElementById("cr-max").value, 10);
      const isPrivate = document.getElementById("cr-private").checked;
      const pvpMode = document.getElementById("cr-pvp").checked;
      const errEl = document.getElementById("cr-error");
      errEl.textContent = "A criar sala...";
      try {
        const room = await Net.createRoom({ name, maxPlayers, isPrivate, pvpMode });
        close();
        this.scene.start("Game", { roomCode: room.id });
      } catch (e) {
        errEl.textContent = "Erro: " + e.message;
      }
    };

    this.events.on("shutdown", close);
  }
}

window.CreateRoomScene = CreateRoomScene;
