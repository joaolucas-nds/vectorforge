# ANALISE — Repetir o desenho e mudar o traço, em qualquer tipo

> **Status:** Decidida — opção 1 aprovada como recomendada pelo dono em 2026-12-26; ver DEC-033. Lote 1 em v0.20.0, roteiro ok; lote 2 em v0.21.0 (DEC-034), roteiro pendente
> **Data:** 2026-12-25

> O QUÊ foi escolhido pelo dono: a frente A [relatado pelo dono, 2026-12-25]. Segue aberto o COMO: mexer na Simetria, que muda links e favoritos antigos, ou criar controles novos, que começam desligados.

## Problema

A Simetria não muda nada em 32 dos 53 tipos; desde a v0.18.0 a interface só avisa. E todo desenho sai com o mesmo traço contínuo. É o último item aberto da F5 («Modificadores universais»). Se nada for feito, o controle segue morto em 60% dos tipos.

## Restricoes / o que foi medido

Protótipo fora do repositório, sobre a v0.19.0 (`ccdc0c8`), canvas 400 [medido por instrumento]. Scripts e folhas em `../261123-ferramentas-chat/261225-modificadores/`.

### 1. Repetir: quanto cada arranjo muda a silhueta

`node run.mjs measure`: 12 seeds por tipo, Complexidade 55. «Age» = a silhueta (malha 32×32, IoU < 0,8 contra o original) muda em pelo menos 75% dos seeds.

| Arranjo | Age, nos 53 tipos | Age, nos 32 em que a Simetria não age |
|---|---|---|
| Espelho | 14 | 8 |
| Giro, 2 cópias (90°) | 25 | 17 |
| Giro, 4 cópias (45°) | 39 | 25 |
| Eco (cópias menores no centro) | 12 | 11 |
| Anel de 6 | 53 | 32 |
| Grade de 4 | 53 | 32 |

- **O espelho quase não age** porque a maioria dos desenhos já nasce simétrica. A hipótese do IDEAS, de que girar ou espelhar resolveria os tipos centrados, não se confirmou.
- **Mudar não é ficar bom.** Na folha `arr.png`, o giro favorece divisor, moldura, floreio e galho, e embola padrão e medalhão. No anel e na grade as cópias saem pequenas, porque o desenho já ocupa pouco do canvas: precisam ser enquadradas pela caixa do desenho.

### 2. Peso do SVG

No pior caso (Complexidade e Simetria 100, 40 seeds), passam de 120 KB: 7 tipos com 2 cópias, 13 com 4 e 17 com 6. O maior é `organic/flow`, com 590 KB em 6 cópias. O teto de 120 KB é nosso; o Canva aceita SVG de até 3 MB [página de ajuda do Canva, consultada em 2026-12-25].

Reaproveitar o desenho com `<use>` tiraria o peso, mas há relatos no fórum do Figma de que ele não importa `<use>`. O arquivo exportado leva cópias de verdade.

### 3. Traço

Na folha `str.png`, os quatro funcionam nos seis tipos testados:
- **Tracejado e pontilhado:** um atributo no grupo; peso praticamente zero.
- **Duplo:** desenha duas vezes, a segunda na cor do fundo; dobra o peso.
- **Tremido** (deslocamento suave dos pontos): de 21 para 23 KB no medalhão Art Deco, de 41 para 41 no fluxo, de 1 para 3 na estrela islâmica. Exige converter círculo, linha e retângulo em caminho.

**Não medido:** como Figma, Canva, Illustrator e Inkscape abrem o tracejado e o duplo; o tempo por clique com cópias.

## Opcoes consideradas

1. **Controles novos, desligados por padrão** — «Repetir» (nenhum, espelho, giro, anel, grade; e o número de cópias) e «Estilo do traço» (contínuo, tracejado, pontilhado, duplo; e tremido). Agem por fora do gerador, nos 53 tipos. Desenho, link e favorito antigos ficam idênticos. *Contra:* mais dois controles na tela, e a Simetria segue sem agir nos 32; o aviso dela passa a apontar para o «Repetir».
2. **Fazer a Simetria comandar as cópias nos 32 tipos** — nenhum controle novo. *Contra:* o valor de fábrica é 50, então os 32 tipos mudam de cara, e links e favoritos antigos deles também. O mesmo controle faria coisas diferentes conforme o tipo.
3. **Dar função própria à Simetria em cada gerador** — o melhor resultado visual por tipo. *Contra:* 32 geradores a reescrever, em cinco ou seis lotes [estimativa], com a mesma quebra de links da opção 2. Fica no IDEAS.
4. **Eco** — descartado: age em 12 tipos, e só fica bem em moldura.
5. **Filtro de SVG para o tremido** — descartado: é aparência, não geometria; quem abre o arquivo para editar recebe o traço reto por baixo do efeito.

## Recomendacao

**Opção 1, em dois lotes.** É a única que age nos 53 tipos sem mudar nenhum desenho existente: o `npm run regress` tem de dar 0 mudanças, e isso se confere por comando.

- **Lote 1 — Repetir (v0.20.0):** espelho, giro, anel e grade; cópias de 2 a 8, enquadradas pela caixa do desenho; limite de cópias quando o SVG ficaria pesado, com aviso; entra no histórico, no link, nos favoritos e nas miniaturas.
- **Lote 2 — Traço (v0.21.0):** tracejado, pontilhado, duplo e tremido, com os mesmos quatro lugares. Fecha a F5.
- **Surpreender:** sorteia os dois controles em cerca de 1 a cada 4 cliques, com cadeado próprio. Assim aparecem sem dominar.

## Riscos

- **Giro embolado em padrão e medalhão.** Sinal: o roteiro visual. Saída: no Surpreender, cada tipo só sorteia os arranjos que lhe caem bem; à mão, todos ficam disponíveis.
- **Tracejado ou duplo abrir errado em outra ferramenta.** Sinal: o roteiro do lote 2 inclui abrir um SVG no programa que o dono usa.
- **Duplo e troca de fundo:** o miolo do traço usa a cor do fundo, e o botão de fundo hoje só troca o retângulo. Tem de redesenhar.
- **Clique lento com muitas cópias.** Medir no lote 1, no Chrome, contra os 162 a 195 ms de hoje em desenho pesado.

## Ponto de decisao

Seguir com a opção 1 como recomendada — controles novos, desligados por padrão, e o Surpreender sorteando os dois em cerca de 1 a cada 4 cliques?
