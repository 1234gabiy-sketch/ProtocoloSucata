// client/js/net.js
// Wrapper fino à volta do SDK do Colyseus + dos endpoints REST de apoio
// (Criar Sala / Procurar Sala / Código de Sala) que já existem em server/index.js.

const Net = {
  client: null,
  room: null,
  displayName: "Convidado_" + Math.floor(Math.random() * 999),

  init() {
    if (this.client) return;
    const proto = location.protocol === "https:" ? "wss" : "ws";
    const endpoint = `${proto}://${location.host}`;
    this.client = new Colyseus.Client(endpoint);
  },

  apiBase() {
    return location.origin;
  },

  // 1. Criar Sala
  async createRoom({ name, maxPlayers, isPrivate, pvpMode, loadSaveId } = {}) {
    this.init();
    const res = await fetch(`${this.apiBase()}/rooms/create`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        maxPlayers,
        isPrivate,
        pvpMode,
        loadSaveId,
        displayName: this.displayName,
      }),
    });
    if (!res.ok) throw new Error("Não foi possível criar a sala.");
    const data = await res.json();
    this.room = await this.client.joinById(data.roomId, {
      displayName: this.displayName,
    });
    return this.room;
  },

  // 2. Procurar Sala
  async searchRooms() {
    const res = await fetch(`${this.apiBase()}/rooms/search`);
    if (!res.ok) throw new Error("Não foi possível procurar salas.");
    return res.json();
  },

  async joinRoom(roomId) {
    this.init();
    this.room = await this.client.joinById(roomId, {
      displayName: this.displayName,
    });
    return this.room;
  },

  // 3. Código de Sala
  async joinByCode(code) {
    return this.joinRoom(code.toUpperCase());
  },

  leave() {
    if (this.room) {
      this.room.leave();
      this.room = null;
    }
  },
};

window.Net = Net;
