# SPEC — F5, lote B1: Art Deco + Geométrico com esqueleto semeado

> **Status:** Implementada pela WO 0022 (v0.14.0) · **Data:** 2026-12-01
> **Origem:** frente B escolhida pelo dono — o esqueleto nos 18 tipos dos lotes 2 e 3 abaixo de 25% [relatado pelo dono, 2026-11-23]; lote B1 pedido em 2026-12-01 («siga para o lote B1 (Art Deco + Geométrico)»).

## Problema
Oito tipos do Art Deco e do Geométrico variavam o detalhe dentro do mesmo contorno (medido em `1be0b14`, `npm run seeds`, silhueta%): artdeco corner 20,6 · divider 10,3 · frame 4,3 · ornament 22,6; geometric divider 0,0 · frame 10,1 · star 19,1 · tessellation 11,2. As molduras ocupam a borda do canvas — trocar detalhe ali não mexe na miniatura; os divisores compartilhavam uma linha-base fixa.

## Critérios de aceite
- [x] Os 8 tipos com `silhueta%` ≥ 25 (medido na cópia do chat: corner 53,6 · divider 43,4 · frame 74,1 · ornament 38,3 · geo divider 37,8 · frame 73,8 · star 38,2 · tessellation 42,9). Placar `silhueta>=25%`: 35/53 → 43/53.
- [x] `npm run regress`: mudam só chaves dos 8 tipos (46 chaves; `geometric/tessellation` muda 4 das 6).
- [x] Compartilhados sem vazamento: `baroque/divider`, `victorian/divider`, `artdeco/pattern`, `islamic/girih` e `islamic/pattern` iguais (regress).
- [x] Pior caso (Complexity 1 · Symmetry 1, canvas 400) ≤ 120 KB: tessellation 61,4 KB; o resto ≤ 35,5 KB.
- [x] `dist`: `//__SCRIPT__` = 0; sonda de UI 18/18; sonda do lote (8 tipos × 4 seeds) sem vazio e sem erro de JS.
- [x] Folhas de contato olhadas: `../261201-lote-b1-artdeco-12-seeds.png`, `../261201-lote-b1-geometrico-12-seeds.png` e `../261201-lote-b1-ornamento-24-seeds.png` (esta depois da correção da proporção do ornamento).
- [x] Roteiro visual do dono — 1–10 ok [relatado pelo dono, 2026-12-01].

## Decisões
- **Esqueleto por tipo:** canto — arranjo (único · par em cima · par oposto · quatro cantos · dois de costas no centro) × escala; divisor Art Deco — comprimento e linhas (inteiro · curto · três linhas · escalonado · partido) × escala do miolo; divisor Geométrico — os mesmos, mais corrente sem linha e ziguezague; molduras — caixa (página · recuada · retrato · paisagem · quadrada; no Geométrico também anel circular) × parte (completa · só cantos · só barras); ornamento — escala da treliça × proporção (igual · alta · larga, esticando um eixo); estrela — arranjo (única · constelação · trio · rosa-dos-ventos · emoldurada) × escala; tesselação — campo (como o `artdeco/pattern` do piloto) × escala da célula.
- **Compartilhados (DEC-018/019):** a linha-base do `genDivider` sai de cima e vai para cada ramo; barroco, vitoriano e o genérico continuam iguais. `genPattern` ganha o esqueleto no ramo `'geo'`, com a lista de campos em outra ordem. `genADFrame` só varia com `vary = true`.

## Fora de escopo
O lote B2 (Barroco + Vitoriano, 10 tipos); Text→Form; Pixel Art.
