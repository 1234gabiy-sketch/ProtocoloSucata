# A Tábua Sagrada do Balanceamento (ou: por que ninguém pode chorar de "arma OP")

Objetivo: **DPS idêntico** entre todas as armas, com o resto dos números a
dançar em volta disso para dar identidade a cada arma sem dar vantagem.

## 1. Fórmula Base

```
DPS = (Dano_por_Hit × Hits_por_Ataque) / Tempo_de_Ataque
```

Definimos uma **Constante de Poder (K)** igual para todas as armas:

```
K = 60   // DPS alvo, fixo para toda a Classe/Arsenal (tweakable, mas um valor só)
```

Toda a arma tem de satisfazer:

```
Dano_por_Hit × Hits_por_Ataque / Tempo_de_Ataque = K
```

A partir daqui, cada arma escolhe **onde** gasta o seu orçamento — não se
pode fugir da equação, só mover os números dentro dela.

## 2. Power Budget — Trade-offs Obrigatórios

Cada arma recebe um **Power Budget Total (PBT)** fixo, repartido em 4 eixos:

```
PBT = Dano + VelocidadeAtaque + Alcance + Mobilidade
```

| Eixo | Sobe o quê | Desce o quê (obrigatório) |
|---|---|---|
| Dano | dano por hit ↑ | velocidade de ataque ↓, alcance ↓ |
| Velocidade de Ataque | hits/segundo ↑ | dano por hit ↓ |
| Alcance | distância de hit ↑ | dano por hit ↓ ou velocidade ↓ |
| Mobilidade (ex: dash extra, área) | utilidade ↑ | dano ↓ proporcional |

Nenhum eixo pode subir sem que outro desça na mesma proporção — o PBT é
constante entre armas da mesma categoria (corpo-a-corpo vs. à distância têm
PBTs diferentes, mas o DPS final continua travado em `K`).

## 3. Exemplos (Arsenal da spec)

| Arma | Dano/Hit | Ataques/s | Alcance | DPS | Trade-off |
|---|---|---|---|---|---|
| Lâmina de Energia | 15 | 4.0 | Curto (1.2m) | 60 | Rápida, mas tens de estar colado ao inimigo. |
| Serra Circular | 20 | 3.0 | Curto-médio (1.8m) | 60 | Hits contínuos, mobilidade reduzida a atacar. |
| Martelo Cinético | 60 | 1.0 | Curto (1.0m) | 60 | Dano brutal, mas janela de recovery longa (punível). |
| Arma de Plasma | 12 | 5.0 | Médio (6m) | 60 | Rajada rápida, dano baixo por tiro. |
| Canhão Sónico | 90 | 0.667 (1 tiro/1.5s) | Longo (10m) | 60 | Sniper: altíssimo dano, cadência lentíssima. |
| Escudo de Pulso | 30 (impacto) | 2.0 | Curtíssimo (área) | 60 | Dano + utilidade defensiva, mas sem alcance nenhum. |

> `(Dano × Ataques/s) = 60` em todas as linhas. É isto que o teste automático
> de balanceamento deve validar sempre que alguém adiciona uma arma nova.

## 4. Verificação Automática (pseudo-regra, implementável como teste unitário)

```js
function validarArma(arma) {
  const dps = arma.dano * arma.ataquesPorSegundo;
  const TOLERANCIA = 0.5; // arredondamentos de game feel
  if (Math.abs(dps - K) > TOLERANCIA) {
    throw new Error(`${arma.nome} está fora do Power Budget! DPS=${dps}, esperado=${K}`);
  }
}
```

## 5. Habilidades (não-dano) e Classes Únicas

Habilidades passivas/ativas (ex: escudo, dash extra, cura em área) recebem o
seu próprio "orçamento paralelo" (ex: `PBT_habilidade = 20`, fixo), nunca
somado ao DPS da arma — assim uma classe não pode ser "a melhor arma + a
melhor habilidade" ao mesmo tempo. Combinado com a **Regra de Unicidade de
Sala** (ninguém pode repetir a combinação arma+habilidade de outro jogador
na mesma partida), o resultado matemático é: toda a build é diferente, nenhuma
é objetivamente superior. Zero meta quebrado, zero pay-to-win — porque não
há dinheiro nenhum nesta equação, só vergonha alheia e reflexos.
