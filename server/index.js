// server/index.js
// Boot do servidor Colyseus + Express.
// Aqui nascem o "Criar Sala", "Procurar Sala" e "Código de Sala" do menu principal.
// Troll mode: o boss já está à espreita no SurvivalRoom. Boa sorte.

const http = require("http");
const path = require("path");
const express = require("express");
const { Server, matchMaker } = require("colyseus");
const { WebSocketTransport } = require("@colyseus/ws-transport") || {};
const { SurvivalRoom } = require("./rooms/SurvivalRoom");

const PORT = process.env.PORT || 2567;

const app = express();
app.use(express.json());

// Serve o cliente (Phaser) como ficheiros estáticos — é isto que faz
// "/" mostrar o jogo em vez de só texto.
app.use(express.static(path.join(__dirname, "..", "client")));

// Healthcheck simples (o Render gosta de bater à porta de vez em quando)
app.get("/healthz", (req, res) => {
  res.send("MEGALOMECH: Protocolo Sucata — servidor de pé, robôs prontos.");
});

const server = http.createServer(app);

const gameServer = new Server({
  server,
});

// Regista o tipo de sala "survival" — é aqui que mora o modo coop.
gameServer.define("survival", SurvivalRoom);

// ---- Endpoints REST de apoio ao menu (opcionais, o cliente também pode
// falar diretamente com o SDK do Colyseus para tudo isto) ----

// 1. Criar Sala
app.post("/rooms/create", async (req, res) => {
  const { name, maxPlayers, isPrivate, pvpMode, loadSaveId, displayName } = req.body;
  try {
    const room = await matchMaker.createRoom("survival", {
      name,
      maxPlayers,
      isPrivate,
      pvpMode,
      loadSaveId,
    });
    res.json({ roomId: room.roomId, code: room.roomId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Procurar Sala (lista salas públicas ativas, com nº jogadores)
app.get("/rooms/search", async (req, res) => {
  try {
    const rooms = await matchMaker.query({ name: "survival", private: false });
    const list = rooms.map((r) => ({
      roomId: r.roomId,
      clients: r.clients,
      maxClients: r.maxClients,
      metadata: r.metadata,
    }));
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Código de Sala (entrada direta — validação simples de formato)
app.get("/rooms/:code/exists", async (req, res) => {
  try {
    const rooms = await matchMaker.query({ roomId: req.params.code });
    res.json({ exists: rooms.length > 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// (O join em si é feito pelo cliente via client.joinById(code) — é o próprio
// SDK do Colyseus que trata do handshake de WebSocket.)

gameServer.listen(PORT).then(() => {
  console.log(`🤖 MEGALOMECH: Protocolo Sucata — a ouvir na porta ${PORT}`);
});
