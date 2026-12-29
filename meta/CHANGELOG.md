# CHANGELOG

> Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/) e versionamento [SemVer](https://semver.org/lang/pt-BR/).
> **Cresce**: entradas novas no topo. Registra só o que foi de fato concluído/entregue.

---

## [Não lançado]
*(vazio)*

---

## [0.22.0] — 2026-12-29
### Adicionado
- **SVG do pixel art:** «Baixar SVG» e «Copiar código SVG» levam os pixels da tela, no tamanho do canvas.
- **Licença MIT.**
- Testes automáticos no GitHub a cada envio (`.github/workflows/testes.yml`).
### Alterado
- **Fontes da interface embutidas:** a tela é a mesma sem internet, e a página não pede nada a outro servidor. O arquivo passa de 195 para 281 KB. Ver DEC-035.
- Todo texto do repositório fica em LF (`.gitattributes`).
- `npm run ui` passa a 185 conferências.
### Corrigido
- «Baixar SVG» no pixel art entregava o último desenho vetorial.
- No WebKit, a miniatura de desenho pontilhado saía em branco (FIX-011) e o seletor de resolução do PNG ficava ilegível.

---

## [0.21.0] — 2026-12-26
### Adicionado
- **Estilo do traço:** contínuo, tracejado, pontilhado ou duplo, em qualquer tipo.
- **Tremido:** controle à parte, de 0 a 100, que entorta a linha como feita à mão e combina com qualquer estilo.
- Os dois entram no histórico, no link, nos favoritos, nas miniaturas e no nome do SVG; têm cadeado, e o Surpreender os usa em 1 a cada 4 sorteios, à parte do Repetir. Ver DEC-034.
- `npm run regress` cobre também os traços (742 chaves).
### Alterado
- Nome de desenho comprido demais para a barra termina em reticências.
- `npm run ui` passa a 181 conferências.
### Corrigido
- Trocar o fundo gravava no histórico uma miniatura com o fundo anterior (FIX-010).

---

## [0.20.0] — 2026-12-26
### Adicionado
- **Repetir:** arruma de 2 a 8 cópias do desenho em espelho, giro, anel ou grade, em qualquer tipo. Entra no histórico, no link, nos favoritos e nas miniaturas; tem cadeado, e o Surpreender o usa em 1 a cada 4 sorteios. Ver DEC-033.
- `npm run regress` cobre também os arranjos (530 chaves).
### Alterado
- Onde a Simetria não age, o aviso aponta para o Repetir.
- O nome do SVG baixado traz o arranjo.
- `npm run ui` passa a 157 conferências.

---

## [0.19.0] — 2026-12-25
### Adicionado
- **Celular** (F4/B, lote 4): desenho no alto, quatro parecidos, abas Estilo · Forma · Cor · Exportar, e Novo seed e Surpreender sempre à mão. Em pé e deitado. Ver DEC-032.
- **Alvos de toque de 44 px** no celular e no tablet, cadeados inclusive.
- **Desenhar à mão com o dedo** ou a caneta.
### Alterado
- O zoom escolhido se mantém quando a janela muda de tamanho.
- No celular, o resultado de exportar e copiar sai em aviso sobre o desenho.
- `npm run ui` passa a 137 conferências.
### Corrigido
- Favoritos não gravados (armazenamento cheio) sumiam no clique seguinte (FIX-009).

---

## [0.18.0] — 2026-12-22
### Adicionado
- **Link do desenho** (F4/B, lote 3): o endereço acompanha o que está na tela, e «Copiar link deste desenho» leva tudo — ajustes, cores, canvas, fundo, modo, texto e fonte. Ver DEC-031.
- **Favoritos:** salvar, abrir, remover (com desfazer), exportar e importar `.json`. Ficam no navegador.
- **Paleta aleatória** com cores que combinam e contraste garantido entre traço e fundo.
- **Controle que não muda nada no tipo atual** aparece apagado, com o motivo escrito.
- **Texto que o tipo ignora** ganha aviso e o atalho «Mostrar como glifo».
- **Avisos visíveis** sobre o desenho; com tudo travado, o aviso traz «Destravar tudo».
### Alterado
- O histórico guarda também texto, fonte, fundo e modo.
- Miniaturas do pixel art mostram os pixels, não a versão vetorial.
- `npm run ui` passa a 121 conferências.
### Corrigido
- Desenhar à mão trocava o seed do desenho principal.
- A página inicial do site perdia o desenho de um link (`…/vectorforge/#s=…`).
- Miniatura podia sair com as cores do desenho atual, em vez das dela.

---

## [0.17.0] — 2026-12-22
### Adicionado
- **Layout novo de desktop** (F4/B, lote 2), sobre o mockup aprovado: controles em seções recolhíveis, com resumo e contagem de cadeados; barra do desenho; exportação à direita. Ver DEC-030.
- **Histórico em miniaturas:** as 12 últimas, clicáveis, com a atual destacada.
- **Seed digitável** e **PNG em 1×, 2× ou 4×**, com o tamanho final escrito.
- **Dicas** também com o foco do teclado; tudo alcançável por Tab, com foco visível.
- Porcentagem do zoom, e rolagem do desenho quando ele passa da tela.
### Alterado
- O navegador lembra as seções abertas e a resolução do PNG.
- `npm run ui` passa a 78 conferências.
### Corrigido
- Espaço num botão alcançado por Tab acionava o sorteio em vez do botão.
- PNG grande demais para o navegador falhava calado; agora avisa.
- No celular o desenho sumia; agora a tela empilha (provisório até o lote 4).

---

## [0.16.0] — 2026-12-22
### Adicionado
- **Interface em português, com seletor PT | EN** no topo (F4/B, lote 1): todos os textos, dicas e nomes de estilo, tipo e paleta. Troca na hora, sem redesenhar, e fica lembrada no navegador. Ver DEC-029.
- **Fundo da paleta:** o desenho usa a cor de fundo da paleta escolhida; o botão de fundo alterna paleta, branco e preto.
- **Desfazer e refazer cobrem o tamanho do canvas.**
- **`npm run ui`** — instrumento da interface: 45 conferências sobre o `dist/`.
### Corrigido
- **PNG saía cortado** e o tamanho do SVG mudava com o zoom (FIX-006).
- **Texto → Forma** cobria a palavra com um disco preto e quebrava com `<` e `&` (FIX-005).
- **Miniaturas** de 18 tipos mostravam só um recorte, às vezes em branco (FIX-007).
- Cadeados cortados na borda do painel; tamanho do canvas digitado fora de 50–3000 ou vazio.
### Alterado
- **Método de trabalho (só tooling/docs):** Kit v1.172.0 → v1.173.1, fundido pelo `_DELTA.md` (fusão de três vias, 0 conflitos): a regra de `.claude/` no CEREBRO passa a mandar o chat gravar no lugar e reler, com a pasta-pai e o `copy /Y` do dono só se a ponte recusar (o Code nunca grava ali); `meta/GUIA-DO-KIT.md` trocado inteiro.

---

## [0.15.0] — 2026-12-01
### Alterado
- **Barroco e Vitoriano com variedade de forma** (F5, lote B2, esqueleto semeado nos 10 tipos que estavam abaixo de 25%): divisores com comprimento e linhas semeados (inteiro, curto, três linhas, escalonado, partido, em curva); cartelas em quatro proporções (larga, alta, redonda, faixa) e três escalas; molduras numa caixa (página, recuada, retrato, paisagem, quadrada) e com parte semeada (completa, só os cantos, só as barras); medalhão barroco com a oval em quatro proporções; medalhão vitoriano com escala e montagem (fita com laço, camafeu oval, quadro quadrado); flourish vitoriano em haste alta, curta, par ou trio; coroa vitoriana fechada, aberta no alto com laço, meia coroa ou oval, com miolo de estrela, laço ou nenhum.
- Placar `npm run seeds`: silhueta>=25% 43/53 → **53/53**. Linha de base do `npm run regress` regravada para as 56 chaves dos 10 tipos; `baroque/acanthus` e `baroque/swag` não mudam. Ver DEC-028.
- **Método de trabalho (só tooling/docs):** Kit v1.170.0 → v1.172.0, fundido pelo `_DELTA.md` (fusão de três vias, 0 conflitos): o detalhe de duas regras longas de higiene sai do CEREBRO para o GUIA («Higiene — o detalhe das regras longas»); o método C completo na skill `/wrap`, no molde de WO e no `CLAUDE.md`; o ritual de turno pede a pasta-pai quando não há acesso a ela.

---

## [0.14.0] — 2026-12-01
### Alterado
- **Art Deco e Geométrico com variedade de forma** (F5, lote B1, esqueleto semeado nos 8 tipos que estavam abaixo de 25%): canto em 5 arranjos (único, par, oposto, os quatro cantos de uma moldura, dois de costas no centro); divisores com comprimento e linhas semeados (inteiro, curto, três linhas, escalonado, partido; no Geométrico também corrente sem linha e ziguezague); molduras numa caixa (página, recuada, retrato, paisagem, quadrada; no Geométrico também anel circular) e com parte semeada (completa, só os cantos, só as barras); ornamento com escala e proporção (igual, alta, larga); estrela em 5 arranjos (única, constelação, trio, rosa-dos-ventos, emoldurada); tesselação num campo (página, círculo, losango, faixa, moldura, arco) com escala da célula.
- Placar `npm run seeds`: silhueta>=25% 35/53 → 43/53. Linha de base do `npm run regress` regravada para as 46 chaves dos 8 tipos; Barroco, Vitoriano, `artdeco/pattern` e o Islâmico não mudam. Ver DEC-027.
- **Método de trabalho (só tooling/docs, sem mudança no produto):** Kit de Contexto v1.135.0 → v1.162.1 — CEREBRO e Instruções fundidos sobre o pacote; `meta/GUIA-DO-KIT.md` novo (referência do kit lida sob demanda: template-update, canal de reserva, sonda, correspondência); skills `apply-wo`/`wrap`/`sondar`, modelo de WO e LOG-TEMPLATE do pacote; `.claude/settings.json` com comandos só de leitura; `.gitignore` com `.claude/settings.local.json`; CONTEXT com «Build e validação». Ver DEC-025.
- **Método de trabalho (só tooling/docs):** Kit v1.162.1 → v1.170.0, fundido pelo `_DELTA.md`, e adoção do método C — o chat grava tudo por troca exata; WO só quando se paga, na forma «conferência»; bloco de git com `git -C`. `meta/GUIA-DO-KIT.md` ganha «Análise antes do compromisso — como escrever», «Refino das Instruções — como refinar» e «Método C — a WO de conferência e o bloco». Ver DEC-026.

---

## [0.13.0] — 2026-11-21
### Alterado
- **Orgânico com variedade de verdade** (F5, lote 5b, com esqueleto semeado por cima do ruído): folhas (radial, única com nervuras, par no caule, ramo, leque), espiral (disco, náutilo com septos, báculo de samambaia, voluta dupla, trio), galho (ereto, inclinado, chorão, coral, trepadeira; pontas com bolinhas ou folhinhas), flor (corola, dobrada, no caule, tulipa, ramalhete; quatro formatos de pétala), mandala (contorno, inteira ou meia, motivo por anel), filotaxia (disco, anel, girassol, oval, setor, par de cabeças), ondas (horizontal, vertical, diagonal; página, faixa ou metade) e flow field (disco, quadrado, oval, faixa, anel; três escalas de campo).
- **`organic/mandala` com gerador próprio** (`genOrganicMandala`); até v0.12.0 era a mandala geométrica com 8 eixos. A `genMandala` não muda para o Geométrico.
- Placar `npm run seeds`: formas>1 47/53 → 52/53, silhueta>=25% 28/53 → 35/53. Linha de base do `npm run regress` regravada para as 48 chaves `organic/*`; os outros estilos não mudam.

---

## [0.12.0] — 2026-11-20
### Alterado
- **Minimal com variedade de verdade** (F5, lote 5a, com esqueleto semeado): símbolo (contorno círculo, quadrado, triângulo, hexágono, arco aberto ou nenhum × miolo raios, cruz, anel, ponto, meia-lua ou barra × escala × posição), marca (círculos sobrepostos, círculo no quadrado, quartos de círculo, barras escalonadas, chevrons, meio cheio, arco sobre ponto; girada e deslocada), linha (comprimento, 1–3 linhas, alinhamento, acento), grade (página, quadrado, círculo, faixa ou coluna × linhas, pontos, células ou tijolos), círculos (concêntricos, tangentes, fileira, sobrepostos, órbita, pilha, em quatro direções). Até v0.11.0 os 6 tipos saíam iguais para qualquer seed.
- **Glyph sem texto:** o seed desenha um sinal assêmico de 1 a 3 «letras» de traços simples (antes, sempre o caractere ✦). Com texto no Text→Form, nada muda.
- Placar `npm run seeds`: formas>1 41/53 → 47/53, silhueta>=25% 22/53 → 28/53. Linha de base do `npm run regress` regravada para as 36 chaves `minimal/*`; os outros estilos não mudam (o `genDivider` segue igual para eles).

---

## [0.11.0] — 2026-11-19
### Adicionado
- **Anti-repetição no R (New seed) e no Surprise:** cada clique sorteia até 12 candidatos (para antes se passar de ~30 ms, sempre pelo menos 2) e mostra o que menos repete as últimas 10 imagens do histórico — mesma silhueta (malha 16×16) ou mesmas escolhas de motivo/arranjo/esqueleto do gerador. Cadeados, histórico e desfazer funcionam como antes. Com texto no Text→Form e no Pixel Art, o sorteio é o de antes. Ver DEC-022.
- **`npm run seeds` com duas colunas informativas, em 200 seeds:** `caras` (grupos de mesma silhueta) e `escolhas` (combinações distintas do `pickOne`). Sem catraca e fora da linha de base: nenhuma das duas reproduz o olho (análise 261119, §5).
### Alterado
- A régua de silhueta sai de `scripts/silhouette.mjs` para `src/core/silhouette.js` — a mesma função no app e no instrumento; ganha `silhouetteIoU`.
- `pickOne` (`core/utils.js`) anota as escolhas quando o registrador `recordChoices` está ligado; o Botânico deixa o `pickOne` local e usa este. Nenhum desenho muda: `npm run regress` com 0 chaves mudadas.

---

## [0.10.0] — 2026-11-18
### Alterado
- **Celta e Islâmico com variedade de verdade** (F5, lote 4, já com esqueleto semeado): nó (estrela de laços, roseta entrelaçada, triquetra, corrente), cruz (braços iguais, cruz alta com base, latina; remates reto, alargado ou bola), estrela islâmica (rosácea, fita {n/k}, enquadrada, khatam; moldura), arabesco (radial, palmeta, faixa). Placar `npm run seeds`: formas>1 29/53 → 41/53, silhueta>=25% 10/53 → 22/53.
- **Geradores próprios do estilo** para os seis tipos que emprestavam de outros: borda celta (trança entre trilhos), medalhão celta (anel trançado + tríscele, triquetra ou roseta), painel de tranças (quadrado, círculo, losango, faixa ou cruz), espiral celta (1 a 4 espirais), borda islâmica (estrelas de 8, losangos, merlões ou entrelaçado), medalhão islâmico (shamsa com pingentes).
- `islamic/girih` e `islamic/pattern` ganham motivos próprios (hexagrama, estrela de seis; khatam, octógono) e o campo/escala de célula semeados; deixam de sair com a mesma silhueta para o mesmo seed (eram iguais em 40 de 40).
- Art Deco, Orgânico e os demais não mudam (`genADFrame`, `genMandala`, `genOrganicSpiral` e `genPattern` dos outros estilos seguem iguais).
- Linha de base do `npm run regress` regravada para as 72 chaves `celtic/*` e `islamic/*`.

---

## [0.9.0] — 2026-11-17
### Adicionado
- **Régua de silhueta no `npm run seeds`** (`scripts/silhouette.mjs`): coluna `silhueta%` — quanto o seed muda o que se lê na miniatura (1 − IoU de uma malha 16×16, calculada da geometria do SVG, sem dependência nova). Entra na catraca e no resumo (`silhueta>=25%: N/53`). Calibrada contra uma sonda rasterizada (Spearman 0,771). Ver DEC-020.
- Primitivas `contourRadius` e `contourPath` (`core/utils.js`): contorno de um desenho radial como função r(a).

### Alterado
- **Piloto do esqueleto semeado** (F5): o seed passa a escolher também a COMPOSIÇÃO em 4 tipos — medalhão Art Deco (círculo, octógono, losango, quadrado, oval alto, arco ou sol nascente; escala; ±1 anel; ±2 raios), padrão Art Deco (campo: página, medalhão, losango, faixa, moldura ou arco; escala da célula), mandala geométrica (contorno, escala, espaçamento dos anéis, ±2 anéis) e símbolo geométrico (contorno, órbita dos nós, escala). Silhueta: medallion 7,0 → 25,8%, pattern 8,8 → 41,9%, mandala 3,0 → 29,7%, symbol 7,5 → 33,2%.
- Celta, Orgânico, fallback e Text→Form, que reusam a mandala sem `vary`, não mudam.
- Linha de base do `npm run regress` regravada para as 24 chaves dos 4 tipos; a do `npm run seeds` ganha a silhueta de todos os tipos.

---

## [0.8.0] — 2026-11-17
### Alterado
- **Barroco e Vitoriano com variedade de verdade** (F5, lote 3): 11 tipos passam a sortear pelo seed a variante de motivo, arranjo e acabamento — medalhão barroco (moldura oval, com contas ou recortada; volutas em C, em S ou folhas; coroa de esferas, concha ou remate), moldura barroca (cantos em voluta, concha ou roseta; ornamento lateral; filete duplo, triplo ou com contas), divisor, cartela, festão (gomo simples, duplo ou em arco; borla, roseta ou pérola), acanto (voluta, acanto lobado, pena; folhas aos pares ou alternadas), medalhão vitoriano (anel com octógono, recortado ou com contas; bordadura de cachos, laçadas ou flores), moldura vitoriana, divisor vitoriano, flourish e cartela vitorianos. O desenho de antes de cada tipo barroco continua sendo uma das variantes. Placar `npm run seeds`: formas>1 18/53 → 29/53.
- `victorian/flourish` e `victorian/cartouche` deixam de ser cópias de `baroque/acanthus` e `baroque/cartouche` (eram iguais byte a byte em 40 de 40 seeds): `genBQAcanthus` e `genBQCartouche` ganham `style`, com repertório próprio do Vitoriano.
- `victorian/wreath` não muda (já variava).
- Linha de base do `npm run regress` regravada para as 66 chaves dos 11 tipos (mudança intencional).

---

## [0.7.0] — 2026-11-16
### Alterado
- **Art Deco e Geométrico com variedade de verdade** (F5, lote 2): os 12 tipos passam a sortear pelo seed a variante de motivo, arranjo e acabamento — medalhão (raios em cunha, degraus, leque ou alternados; anéis em círculo, octógono ou dodecágono; três miolos; três acabamentos), moldura (cantos em colchete, leque ou zigurate; quatro motivos de borda; filete simples, duplo ou triplo), divisor, canto, padrão (polígono, escama, leque, chevron; malha reta ou em tijolo), ornamento (quatro células × quatro contornos × três miolos), mandala (pétala por anel, anéis escalonados), moldura geométrica, divisor geométrico, tesselação (polígono, estrela, Truchet, roseta), estrela ({n/k}, alternada, três giros) e símbolo. O desenho de antes de cada tipo continua sendo uma das variantes. Placar `npm run seeds`: formas>1 6/53 → 18/53.
- Celta, Islâmico e Orgânico, que reusam `genADFrame`, `genMandala` e `genPattern`, não mudam: a variação só liga para o estilo dono.
- Linha de base do `npm run regress` regravada para as 72 chaves `artdeco/*` e `geometric/*` (mudança intencional).

---

## [0.6.0] — 2026-11-15
### Adicionado
- **`npm run seeds`** (`scripts/seeds.mjs`) — instrumento de sensibilidade ao seed: por tipo, quantos desenhos e quantas estruturas diferentes saem de 40 seeds; catraca contra perda de variedade. Ver DEC-017.

### Alterado
- **Botânico com variedade de verdade** (F5, lote 1): `tree` vira L-System estocástico (o seed escolhe a regra de cada galho e perturba ângulos, comprimentos e inclinação); `koch` sorteia entre 5 curvas (floco, anti-floco, ilha quadrática, Minkowski, hexágono) e a orientação; `dragon` sorteia entre 5 curvas (Heighway, twindragon, Lévy C, terdragon, Sierpiński), orientação e espelhamento, e o Symmetry passa a ser o número de cópias giradas. Os três ocupam ~83% do canvas (antes ~40%). Pior caso: tree 54 KB (antes 166 KB), koch 43 KB, dragon 111 KB.
- Linha de base do `npm run regress` regravada para as 18 chaves `botanical/*` (mudança intencional).

### Corrigido
- **FIX-004** — o build podia gerar um `dist/vectorforge.html` com o JavaScript quebrado: `scripts/build.js` injetava o bundle com `String.replace` e string, que interpreta `$&`; o minificador gerou `$&&` e o marcador voltou para o meio do código. Agora substitui por função e confere que o bundle entrou inteiro.

---

## [0.5.0] — 2026-11-12
### Adicionado
- **Ciclo de exploração** (`src/core/explore.js`, DEC-015): prévia ao vivo em todos os controles (sem botão de gerar); **🎲 Surprise** (Espaço) sorteia estilo, tipo, paleta e parâmetros sem nunca repetir o anterior; **cadeados** por parâmetro; **↻ New seed** (R); **desfazer/refazer** (Ctrl+Z / Ctrl+Shift+Z, 60 estados); variações **«Like this»** (±20 em Complexity/Symmetry + seed novo).
- **`npm run regress`** — instrumento de regressão dos geradores (`scripts/regress.mjs`): compara a saída das 318 combinações estilo × tipo × tamanho × parâmetros com a linha de base versionada `scripts/regress-baseline.json` e sai com erro se alguma saída antiga mudou. `--update` regrava a linha de base. Ver DEC-014.
- **`README.md`** de verdade (antes, uma linha com aspas literais): o que é o projeto, como abrir (GitHub Pages ou arquivo local), os 9 estilos e 53 tipos, recursos, desenvolvimento e estrutura.

### Corrigido
- **FIX-003** — canvas podia abrir vazio (0×0 ou tamanho negativo) quando a página carregava sem área visível; `fitToView()` agora tem piso, tenta de novo no próximo quadro e re-enquadra ao redimensionar a janela ou voltar a aba.

---

## [0.4.0] — 2026-11-11
### Adicionado
- **Flow Fields (F3)** — novo tipo `flow` no estilo Organic (`genFlowField` em `src/generators/organic.js`): partículas seguem um campo de direções do Simplex Noise dentro de um disco de raio `sz`; Complexity → densidade (30–120 partículas, 40–120 passos), Symmetry → 1 a 8 cópias rotacionais. Um único `<path>` por desenho. Fecha o critério de conclusão de F3. Ver DEC-013.

### Alterado
- **Método de trabalho (só tooling/docs, sem mudança no produto):** ASU e FlatDrop descontinuados; modo Code instalado (`CLAUDE.md`, `.claude/` com skills `apply-wo`/`wrap`/`sondar`, `meta/workorders/`, `meta/SPEC.md`). CEREBRO, Instruções e docs vivos migrados ao Kit v1.135.0. Ver DEC-012.

---

## [0.3.0] — 2026-07-24
### Adicionado
- **Motor L-System + novo estilo Botanical (F3)**: `lsystemExpand` (reescrita de string) e `turtleToPath` (interpretação turtle graphics) em `src/generators/botanical.js`, reaproveitáveis para futuras formas L-System. 3 presets novos: `tree` (árvore recursiva, regra clássica de Lindenmayer), `koch` (floco de neve de Koch), `dragon` (Dragon curve). `comp` controla iterações/profundidade em todos; `sym` controla o ângulo de ramificação na árvore e jitter/alternância decorativa nos outros dois (o ângulo de Koch/Dragon é fixo por definição da curva). Ver DEC-011.
- **`index.html` de redirect na raiz do repo** — GitHub Pages a partir da raiz caía no fallback do `README.md`; agora redireciona para `dist/vectorforge.html`.

### Alterado
- **Reestruturação interna (F3): `vectorforge.html` dividido em 16 módulos ES** sob `src/` (`core/{utils,state,ui,view,generate,export}.js` + `generators/{artdeco,baroque,geometric,victorian,celtic,islamic,minimal,organic,generic}.js` + `main.js`). Build via `npm run build` (esbuild, bundle IIFE + inlining de CSS/JS num template HTML) gera `dist/vectorforge.html` — o mesmo arquivo único distribuível de sempre. Verificado byte-a-byte idêntico ao `vectorforge.html` anterior em todas as 49 combinações estilo×tipo pré-existentes, mais Text→Form, Draw mode, Pixel Art, Export e controles de canvas. Ver DEC-010.

---

## [0.2.0] — 2026-06-30
### Adicionado
- **Simplex Noise 2D** (`snoise`, `snoiseSetSeed`): implementação Gustavson (MIT), ~80 linhas, zero dependências. Noise reproducível: `snoiseSetSeed(seed)` chamado no início de `generateContent()` garante que o mesmo seed produz o mesmo campo de noise. Abre caminho para Flow Fields e qualquer gerador futuro baseado em campo contínuo.
- **Gerador `genPhyllotaxis`**: novo tipo `phyllotaxis` no estilo Organic. Usa o ângulo áureo (φ → 137.507°) para distribuir pontos em espiral, com perturbação radial via Simplex Noise e anéis-guia concêntricos. Complexity → densidade (60–280 pontos); Symmetry → alternância de cor e número de anéis.

### Modificado
- **`genOrganicLeaf`**: noise nos comprimentos e nos dois pontos de controle Bézier de cada pétala → assimetria orgânica natural, elimina aspecto "paramétrico perfeito" do v0.1.0. Nervura central desviada levemente por noise em complexity > 0.4.
- **`genWave`**: noise Simplex sobreposto ao seno base. Proporção noise/seno cresce com complexity (baixo → ondas limpas; alto → ondas com textura orgânica pronunciada). Cada faixa usa coordenada de noise distinta para não replicar padrão.

### Corrigido
- **FIX-001** — Botão "↻ Regenerate" não sorteava seed novo: `doGen()` substituído por novo handler `doGenRandom()` que sorteia `state.seed = Math.ceil(Math.random() * 999)`, sincroniza slider e display, e então chama `doGen()`. Botão deixa de ser idempotente.
- **FIX-002** — Export PNG no modo Pixel Art baixava o SVG anterior: `xPNG()` agora checa `state.mode === 'pixel'` e usa `px-canvas.toBlob()` com `imageSmoothingEnabled = false` (preserva pixel perfeito no upscale). Modo vector mantém fluxo SVG→canvas@2x original.

---

## [0.1.0] — 2026-06-23
### Adicionado
- Aplicação completa em arquivo único `vectorforge.html` (zero dependências de runtime).
- **8 estilos de arte procedural**: Art Deco, Baroque, Geometric, Victorian, Celtic, Islamic, Minimal, Organic.
- **6 tipos de saída por estilo** (48 combinações no total): medallion, frame, divider, corner, pattern, ornament/knot/star/arabesque/leaf/glyph e variantes por estilo.
- **5 sliders de parâmetro**: Complexity, Symmetry, Stroke width, Fill opacity, Seed (1–999).
- **Canvas size** customizável (50–3000px) com presets de proporção: 1:1, 4:3, 16:9, 3:4, A4.
- **8 paletas de cor** com stroke/fill/bg coordenados: Noir & Gold, Midnight, Sepia, Cobalt, Forest, Crimson, Lilac, Copper.
- **Text → Form**: textarea com seleção de tipografia (Serif, Sans, Mono, Cursive, Fantasy) que gera glyph SVG decorado com anéis radiais.
- **4 variações automáticas** geradas a partir do seed atual (+0/+111/+222/+333), clicáveis para aplicar.
- **Export SVG** (arquivo com declaração XML), **PNG @2x** (via Canvas API) e **Copy SVG code** (clipboard).
- **Modo Pixel Art** (toggle no topbar): gerador por pixel usando simetria radial e setor angular.
- **Modo Draw freehand**: esboça no canvas com mouse; ao soltar, calcula bounding box e gera ornamento centrado na área desenhada.
- **Controles de canvas**: zoom (−0.25/Fit/+0.25), toggle fundo escuro/claro, grid de referência sobreposição SVG.
- **PRNG seeded** (`mkRand`) para reproducibilidade total: seed + parâmetros = SVG determinístico.
- **UI dark theme** com identidade visual própria: DM Mono (mono), Fraunces (serif display), accent `#c8a96e` (ouro).
- Kit de Contexto Universal preenchido: CONTEXT.md, STATUS.md, DECISIONS.md, CHANGELOG.md, IDEAS.md, ROADMAP.md, GLOSSARY.md, HISTORICO.md, LOG-TEMPLATE.md, logs/2026-06-23.md.
