# MEGALOMECH: Protocolo Sucata 🤖🔥
*(nome de código oficialmente aprovado pelo comité de "vamos ver se isto corre")*

> Um boss gigante vai olhar para ti, tocar um bullet-hell em synthwave acelerado,
> e tu vais morrer a 220 BPM. É suposto ser assim. Não é bug, é *vibe*.

Jogo 2D de ação/sobrevivência Sci-Fi, visto de lado (side-scroller, "2.5D" na
silhueta mas 100% jogabilidade 2D), multiplayer cooperativo com servidor
autoritativo. Robôs com paleta de cores emissivas, armas com DPS igualzinho
umas às outras (sim, a Serra Circular e a Arma de Plasma são **matematicamente
irmãs gémeas**, só vestem roupa diferente), e uma sala que lembra o teu
progresso mesmo depois de todos saírem a meio da luta porque alguém teve de
ir atender a porta.

---

## 1. Stack Tecnológica (a escolha "funciona em tudo sem chorar")

| Camada | Tecnologia | Porquê |
|---|---|---|
| Cliente | **Phaser 3** (Canvas/WebGL) | Mesmo build corre em PC (browser) e Mobile (browser/WebView); controlos táteis e teclado coexistem no mesmo código. |
| Rede/Servidor | **Node.js + Colyseus** | Rooms autoritativas, state sync automático, reconexão, ideal para "Criar Sala / Procurar Sala / Código de Sala". |
| Transporte | WebSocket (Colyseus built-in) | Baixa latência, binário compacto (schema), funciona atrás de proxies do Render. |
| Persistência | JSON em disco (dev) → trocar por Redis/Postgres (prod) | Save/Load por `roomId`, fácil de migrar sem mexer na lógica de jogo. |
| Deploy | **Render (Web Service)** | `render.yaml` incluído. Um clique, um dyno, um boss a gritar. |

## 2. Arquitetura de Pastas

```
megalomech/
├── README.md                  # este ficheiro (sim, a piada também é documentação)
├── BALANCE.md                 # a fórmula sagrada do "nenhuma arma é melhor que outra"
├── package.json                # dependências do servidor
├── render.yaml                 # deploy 1-clique no Render
├── server/
│   ├── index.js                # boot do servidor + Criar/Procurar/Código de Sala
│   └── rooms/
│       └── SurvivalRoom.js     # sala autoritativa: estado, inimigos, bosses, sync
└── schemas/
    └── GameState.js            # schema de rede + save/load + verificação de classes únicas
```

> Na versão "jogo completo de verdade" isto cresce para `client/` (Phaser:
> cenas, sprites, input adapter PC/Mobile), `shared/BalanceConfig.js` (a
> tabela de armas partilhada entre cliente e servidor, para ninguém fazer
> batota a calcular dano no browser) e `assets/` (sprites, spritesheets de
> animação, SFX chiptune). Aqui vais os 7 ficheiros-base pedidos, prontos a
> correr e a servir de esqueleto para tudo isso.

## 3. Como correr localmente

```bash
npm install
npm start
# servidor Colyseus em ws://localhost:2567
```

## 4. Deploy no Render

1. Sobe este repo para o GitHub.
2. No Render: **New → Blueprint**, aponta para o repo (lê o `render.yaml` sozinho).
3. Render constrói com `npm install`, arranca com `npm start`.
4. O teu cliente Phaser liga a `wss://<o-teu-app>.onrender.com`.

## 5. Modos de Jogar (menu principal)

- **Criar Sala** → `room.create("survival", { name, maxPlayers, private, loadSaveId })`
- **Procurar Sala** → lista de salas públicas via `client.getAvailableRooms("survival")` (ping + nº jogadores vem de série no Colyseus).
- **Código de Sala** → `client.joinById(roomId)` com um código alfanumérico curto gerado no `onCreate`.

## 6. Regra de Unicidade de Classe

Implementada em `SurvivalRoom.js` → `isClassAvailable()`. Bloqueia no servidor
(nunca confies no cliente, ele mente, é adolescente). Ver secção 4 do `BALANCE.md`.

---

*Troll mode disclaimer: os nomes são exagerados de propósito, o código por
baixo é sério e corre. Ajusta números, sprites e vergonha alheia à vontade.*
