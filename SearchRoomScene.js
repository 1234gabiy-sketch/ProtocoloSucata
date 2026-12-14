// client/js/scenes/SearchRoomScene.js — lista de salas públicas (GET /rooms/search).

class SearchRoomScene extends Phaser.Scene {
  constructor() {
    super("SearchRoom");
  }

  create() {
    this.cameras.main.setBackgroundColor("#14161a");
    this.add
      .text(this.scale.width / 2, 40, "PROCURAR SALA", {
        fontFamily: "monospace",
        fontSize: "24px",
        color: "#2dd4e8",
      })
      .setOrigin(0.5);

    this.overlay = document.getElementById("ui-overlay");
    this.overlay.classList.add("active");

    this.renderPanel([], "A procurar salas...");
    this.refresh();

    this.events.on("shutdown", () => {
      this.overlay.classList.remove("active");
      this.overlay.innerHTML = "";
    });
  }

  renderPanel(rooms, status = "") {
    const rows = rooms.length
      ? rooms
          .map(
            (r) => `
        <div class="room-row ${r.clients >= r.maxClients ? "full" : ""}" data-id="${r.roomId}">
          <span>${r.roomId}</span><span>${r.clients}/${r.maxClients}</span>
        </div>`
          )
          .join("")
      : `<div class="ui-error">${status || "Nenhuma sala pública encontrada."}</div>`;

    this.overlay.innerHTML = `
      <div class="ui-panel" style="min-width:320px">
        <h2>SALAS PÚBLICAS</h2>
        <div id="sr-list">${rows}</div>
        <button class="ui-btn" id="sr-refresh">ATUALIZAR</button>
        <button class="ui-btn danger" id="sr-cancel">VOLTAR</button>
        <div class="ui-error" id="sr-error"></div>
      </div>
    `;

    this.overlay.querySelectorAll(".room-row:not(.full)").forEach((el) => {
      el.onclick = async () => {
        try {
          const room = await Net.joinRoom(el.dataset.id);
          this.overlay.classList.remove("active");
          this.overlay.innerHTML = "";
          this.scene.start("Game", { roomCode: room.id });
        } catch (e) {
          document.getElementById("sr-error").textContent = "Erro: " + e.message;
        }
      };
    });

    document.getElementById("sr-refresh").onclick = () => this.refresh();
    document.getElementById("sr-cancel").onclick = () => {
      this.overlay.classList.remove("active");
      this.overlay.innerHTML = "";
      this.scene.start("PlayMenu");
    };
  }

  async refresh() {
    try {
      const rooms = await Net.searchRooms();
      this.renderPanel(rooms);
    } catch (e) {
      this.renderPanel([], "Erro a procurar salas: " + e.message);
    }
  }
}

window.SearchRoomScene = SearchRoomScene;
