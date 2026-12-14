# Arte do jogo (Pixelwright)

O código do cliente já está pronto para usar a arte pixel-art real feita no
Pixelwright — enquanto um ficheiro não existir aqui, o jogo mostra um
retângulo colorido no lugar (ver `client/js/placeholders.js`), para nunca
partir.

Para ligar a arte real, descarrega os `.zip`/`.png` exportados e extrai-os
para dentro destas pastas, **com estes nomes exatos** (minúsculas, sem
acentos):

## `client/assets/characters/`

Cada ficheiro vem de um export `phaser` (zip com `.png` + `.json`):

- `mechpilotbase.png` + `.json`
- `mechpilotcarmesim.png` + `.json`
- `mechpilottoxico.png` + `.json`
- `mechpilotdourado.png` + `.json`
- `mechpilotserra.png` + `.json`
- `mechpilotplasma.png` + `.json`
- `dronehostil.png` + `.json`
- `elitehostil.png` + `.json`
- `bossguardiaocoveiro.png` + `.json`
- `bossenxamerainha.png` + `.json` (exportado como `bossenxamerainha2`, renomear)
- `bosskrakenmecanico.png` + `.json`
- `bosscapitaocorrosao.png` + `.json`
- `bossdjapocalipse.png` + `.json`
- `bosssentinelaholografica.png` + `.json`
- `bossfornalhatita.png` + `.json`
- `bossmegalomechprime.png` + `.json`

## `client/assets/maps/`

Export `maps-png` de cada tileset (ou a imagem do mapa já composto):

- `necropoledeaco.png`
- `portosintetico.png`
- `distritoneon.png`
- `fundicaoterminal.png`

## `client/assets/ui/`

PNGs simples (export `png`):

- `uipainelmenu.png`
- `uibotoes.png`
- `uibarravida.png`
- `uimolduraslot.png`
- `uilogotitulo.png`
- `uipaineljogar.png`
- `uipainelsala.png`
- `uipainelprocurarsala.png`
- `uipainelinserircodigo.png`
- `uiiconemunicao.png`
- `uiindicadoronda.png`

Assim que estes ficheiros existirem com estes nomes, faz commit/push — o
`BootScene.js` já os carrega automaticamente, sem precisar de mudar código.
