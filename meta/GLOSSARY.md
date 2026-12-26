# GLOSSARY.md — Termos do Projeto

> **Opcional.** Use quando o projeto tem vocabulário próprio (nomes de módulos, conceitos, identificadores) que o assistente reexplicaria a cada conversa sem isto.
> Mantenha curto: só o que não é óbvio para alguém de fora.

---

## Conceitos do projeto

- **Estilo (style)** — categoria artística que determina o conjunto de algoritmos disponíveis (ex.: `'artdeco'`, `'baroque'`). Cada estilo tem seus próprios geradores e lista de tipos válidos em `TYPES_BY_STYLE`.
- **Tipo (type)** — subcategoria de saída dentro de um estilo (ex.: `'medallion'`, `'frame'`, `'divider'`). Determina qual função geradora é chamada.
- **Complexity (comp)** — parâmetro float 0–1 que controla densidade, número de elementos, camadas e detalhes nos geradores. Alto = mais denso.
- **Symmetry (sym)** — parâmetro float 0–1 que controla o número de eixos/pontos de simetria. Alto = mais pontos/faces no polígono ou pétala.
- **Seed** — inteiro 1–999 passado ao PRNG (`mkRand`) para tornar a geração determinística. Mesmo seed + mesmos parâmetros = SVG idêntico.
- **Variation («Like this»)** — uma das 4 miniaturas: a 0 é o estado atual; 1–3 mexem Complexity e Symmetry ±20 pontos e trocam o seed, respeitando os cadeados. Clicar adota os valores, e a escolhida vira a nova base. Até v0.4.0 eram só seeds +0/+111/+222/+333 (DEC-015).
- **Surprise** — sorteio de todos os parâmetros não travados (botão 🎲 e tecla Espaço); nunca repete o estado anterior (DEC-015).
- **Cadeado (lock)** — trava um parâmetro contra o Surprise (estilo, tipo, paleta, cada slider). Travar o tipo segura o estilo. New seed (R) ignora o cadeado do seed.
- **Histórico** — até 60 snapshots de parâmetros para desfazer/refazer (Ctrl+Z / Ctrl+Shift+Z); entra por ação, não por quadro de arraste. Desde v0.17.0 as 12 últimas aparecem em miniaturas clicáveis (DEC-030).
- **Palette (pal)** — índice 0–7 que seleciona um dos 8 objetos `PALETTES`, cada um com `stroke`, `fill`, `bg` e `fill2`.
- **SO / FG / FG2** — strings de atributos SVG geradas por `generateContent()` e passadas aos geradores: `SO` = stroke only (sem fill), `FG` = fill com a cor de acento, `FG2` = fill2 com opacidade aumentada.
- **Draw mode** — modo freehand onde o usuário esboça com o mouse; ao soltar, `convertDrawToOrnament()` calcula o bounding box do traço e gera um ornamento centrado nessa área.
- **Text → Form** — feature que usa o conteúdo da textarea como base para um glyph SVG decorado com anéis radiais e linhas radiais (tipo `'glyph'` no estilo Minimal, ou tipos `'symbol'`/`'mark'` com texto).
- **Pixel Art mode** — modo alternativo ao SVG: usa Canvas 2D API para gerar arte pixel-by-pixel com simetria radial. Não sincroniza `snoiseSetSeed` automaticamente (pipeline paralelo, não passa por `generateContent()` — ver débito técnico em IDEAS.md).
- **Simplex Noise (`snoise`)** — ruído gradiente 2D com coerência espacial (pontos vizinhos têm valores parecidos), ao contrário do ruído branco de `mkRand()`. Implementação Gustavson (MIT), zero deps. Retorna float em `[-1, 1]`. Ver DEC-006.
- **`snoiseSetSeed(seed)`** — reembaralha a tabela de permutação do Simplex Noise deterministicamente via `mkRand(seed)`. Precisa ser chamada antes de qualquer uso de `snoise()` para garantir reproducibilidade; já é chamada automaticamente no início de `generateContent()`.
- **Phyllotaxis** — padrão de disposição espiral presente em girassóis, pinhas e alcachofras, gerado pelo ângulo áureo (φ → ≈137.507°). Tipo `phyllotaxis` no estilo Organic desde v0.2.0 (`genPhyllotaxis`).
- **Ângulo áureo (golden angle)** — `π × (3 − √5)`, deriva de φ (proporção áurea); usado em `genPhyllotaxis` para distribuir pontos sem sobreposição visual, replicando o padrão de crescimento vegetal real.
- **L-System (Lindenmayer system)** — sistema de reescrita de strings onde um axioma inicial é expandido N vezes aplicando regras símbolo→substituição; a string final é interpretada como comandos de desenho (turtle graphics). Motor genérico em `lsystemExpand`/`turtleToPath` (`src/generators/botanical.js`), desde v0.3.0 (DEC-011).
- **Axioma** — a string inicial de um L-System (ex.: `"X"` para a árvore, `"F--F--F"` para o Koch snowflake, `"FX"` para a Dragon curve), antes de qualquer reescrita.
- **Turtle graphics** — modelo de desenho onde um cursor ("turtle") se move por comandos relativos: `F`/`G` desenha para frente, `f` move sem desenhar, `+`/`-` giram, `[`/`]` empilham/desempilham posição+ângulo (usado para ramificação, ex. na árvore). Implementado em `turtleToPath`.
- **Estilo Botanical** — estilo introduzido em v0.3.0 (F3), com 3 tipos: `tree` (árvore recursiva), `koch` (floco de neve de Koch) e `dragon` (Dragon curve) — todos gerados pelo motor L-System, ver DEC-011.
- **Flow Field (campo de fluxo)** — campo de direções derivado do Simplex Noise; partículas soltas nele andam passo a passo na direção local e traçam linhas de corrente. Tipo `flow` no estilo Organic desde v0.4.0 (`genFlowField`, DEC-013). **Folds** = número de cópias rotacionais (1–8), controlado por Symmetry.

## Arquiteturas / módulos

- **`generateContent(style, type, cx, cy, sz, ...)`** — função central de despacho: consulta `generators[style][type]` e chama o gerador correto.
- **`generators`** — objeto de dois níveis `{style: {type: () => string}}` que mapeia cada combinação para sua função geradora.
- **`TYPES_BY_STYLE`** — objeto `{style: string[]}` que lista os tipos válidos por estilo; usado por `buildTypeChips()` para construir a UI.
- **`PALETTES`** — array de 8 objetos de paleta; índice `state.pal` seleciona o ativo.
- **`mkRand(seed)`** — factory de PRNG seeded; retorna closure `() => float [0,1)`.
- **`doGen()`** — orquestra leitura de controles, chamada a `generateContent()`, montagem do SVG e atualização do DOM.
- **`doGenRandom()`** — handler do antigo botão "↻ Regenerate" (v0.2.0, FIX-001): sorteia `state.seed` e chama `doGen()`. Desde v0.5.0 o botão do topo chama `newSeed()` (`src/core/explore.js`), que garante seed diferente e registra no histórico; `doGenRandom` segue exportado só por compatibilidade.
- **`t(chave)` / `DICT`** — `src/core/i18n.js`: todos os textos da interface, em PT e EN. Os ids internos (`artdeco`, `medallion`) seguem em inglês no estado, no código e no nome do arquivo exportado (DEC-029).
- **`canvasBg()` / `state.bg`** — fundo do desenho: `'palette'` (o da paleta, padrão), `'white'` ou `'dark'` (DEC-029).
- **Retrato (`snapshot()`)** — os campos que definem um desenho (lista em `SNAP_KEYS`, `src/core/state.js`); é o que histórico, variações, link e favoritos guardam (DEC-031).
- **`ART_REV`** — revisão dos geradores gravada em link e favorito; diferente da atual, a interface avisa que o desenho pode ter mudado (DEC-031).
- **Paleta própria** — `state.pal` como texto `traço-acento-fundo` em hexadecimal, em vez de índice 0–7. Lida sempre por `palette()`.
- **Modificador** — controle que age por fora do gerador, em qualquer tipo, e começa desligado (DEC-033).
- **Repetir / arranjo (`rep`)** — cópias do desenho em espelho, giro, anel ou grade; no retrato é um texto, como `ring-6` (DEC-033).
- **Estilo do traço (`line`) e tremido (`wob`)** — modificadores da linha, por fora do gerador: contínuo, tracejado, pontilhado ou duplo; e a intensidade do tremor, de 0 a 1 no retrato (DEC-034).
- **Miolo (`gap`)** — a linha na cor do fundo que abre o vão do traço duplo; classe `gap` no SVG.
- **Tela compacta** — o layout de celular: até 860 px de largura, ou até 1000 px com até 500 px de altura (DEC-032).
- **`state`** — objeto global único com todo o estado da aplicação (estilo, tipo, parâmetros, modo, zoom, vars, etc.).

## Comandos / artefatos

- **`vectorforge.html`** — nome do arquivo distribuível final; desde 2026-07-07 é **gerado** em `dist/vectorforge.html` por `npm run build`, não editado diretamente (ver `src/` + DEC-010).
- **`src/`** — código-fonte modular (16 arquivos ES): `core/` (utils, state, ui, view, generate, export) + `generators/` (um por estilo + generic) + `main.js`.
- **`dist/vectorforge.html`** — o arquivo único que o usuário final abre. Gerado, mas versionado no Git (ver DEC-010).
- **`scripts/build.js`** — script Node que roda esbuild (bundle IIFE de `main.js`) e injeta o resultado + o CSS num template HTML, produzindo `dist/vectorforge.html`.
- **`npm run regress` / linha de base** — instrumento `scripts/regress.mjs`: renderiza as 742 chaves (318 dos geradores, 212 do «Repetir» e 212 dos traços; estilo/tipo/tamanho/seed) e compara o hash de cada uma com `scripts/regress-baseline.json`. Reprova (sai 1) se uma chave antiga muda, some ou oscila; chave nova não reprova. `--update` regrava a linha de base (DEC-014).
- **`npm run ui`** — instrumento `scripts/ui.mjs`: abre o `dist/` em jsdom e confere o comportamento da interface; reprova (sai 1) se algo falhar (DEC-029).
- **`npm run seeds` / sensibilidade ao seed** — instrumento `scripts/seeds.mjs`: por tipo, em 40 seeds com os mesmos sliders, conta **distintos** (SVGs diferentes) e **formas** (estruturas diferentes). Catraca: reprova se um tipo perde variedade; meta da F5 = formas>1 em 53/53 (DEC-017).
- **L-System estocástico** — L-System em que uma regra tem várias alternativas e o PRNG sorteia uma a cada ocorrência (`lsystemExpandStochastic`); é o que faz o seed mudar a estrutura da árvore.
- **Escolha semeada** — decisão de estrutura tomada pelo PRNG do seed (`pickOne` em `core/utils.js`): qual variante de motivo, arranjo ou acabamento entra no desenho. É o que a F5 dá a cada tipo para a métrica «formas» subir (DEC-018).
- **Polígono estrelado {n/k}** — `polygramPath`: liga cada um dos n vértices ao k-ésimo seguinte; com divisor comum vira laços separados ({6/2} = dois triângulos). Usado no Geométrico.
- **Truchet** — ladrilho com dois quartos de círculo em cantos opostos, girado ao acaso em cada célula; a malha forma caminhos contínuos. Variante da tesselação geométrica.
- **Voluta** — espiral de remate (`spiralPath` em `core/utils.js`, Arquimedes, pontos fixos por volta). Usada no Barroco e no Vitoriano.
- **Concha em leque** — meia-lua com nervuras saindo do centro (`shellFanPaths`): devolve contorno e nervuras como dois paths. Crista, canto e ornamento lateral do Barroco.
- **Silhueta (régua)** — coluna `silhueta%` do `npm run seeds`: quanto o seed muda o que se lê na MINIATURA — média de 1 − IoU da ocupação de uma malha 16×16 entre pares de seeds, calculada da geometria do SVG (`src/core/silhouette.js`; até v0.10.0 em `scripts/silhouette.mjs`). Meta da F5 a partir do piloto: ≥ 25% (DEC-020).
- **Esqueleto semeado** — o seed escolhe a COMPOSIÇÃO (contorno, escala, arranjo, desvio de contagem), não só o detalhe; contorno como função r(a) (`contourRadius`/`contourPath`). Piloto em 4 tipos (DEC-020).
- **Triquetra / tríscele** — motivos celtas: três pétalas entrelaçadas (com anel) e três espirais saindo de um centro. Usados no nó, no medalhão e na espiral celtas (DEC-021).
- **Shamsa** — medalhão islâmico em «sol», com estrela central, anel de pétalas e pingentes nas pontas (`genIslamicMedallion`).
- **Khatam** — estrela de 8 pontas feita de dois quadrados ({8/2}); em malha quadrada, os vãos formam cruzes. Motivo do `islamic/pattern`.
- **Caras** — quantas silhuetas distintas um tipo produz: seeds agrupadas por IoU ≥ 0,8 na malha 16×16 da régua de silhueta. Coluna informativa do `npm run seeds` desde v0.11.0 (200 seeds, DEC-022). «Varia» (silhueta média alta) não é «não repete» (poucas caras). Não reproduz o olho: a malha vê ONDE há tinta, não QUE forma — dois motivos no mesmo contorno contam como uma cara (análise 261119, §5).
- **Escolhas (tupla)** — os índices que os `pickOne` de um desenho sortearam, anotados por `recordChoices` (`core/utils.js`). Mesma tupla no mesmo tipo = o gerador tomou as mesmas decisões de motivo, arranjo e esqueleto. Coluna informativa `escolhas` do `npm run seeds` e um dos dois sinais da anti-repetição (DEC-022).
- **Anti-repetição** — R e Surprise geram até 12 candidatos (orçamento ~30 ms) e mostram o que menos repete as últimas 10 imagens do histórico — mesma silhueta OU mesmas escolhas (`pickNovel`, `explore.js`, DEC-022).
- **Sinal assêmico** — o `glyph` do Minimal sem texto (v0.12.0, DEC-023): 1 a 3 «letras» que parecem escrita mas não são, montadas de traços simples (haste, bojo, barra, diagonal, gancho, ponto) sorteados pelo seed.
- **esbuild** — bundler JS/CSS usado só em tempo de desenvolvimento (devDependency); não é dependência de runtime do app entregue.
- **IIFE (Immediately Invoked Function Expression)** — formato de bundle escolhido (`format: 'iife'` no esbuild) para que o JS bundlado se comporte como o `<script>` clássico original (execução síncrona, sem defer de módulo). Funções declaradas dentro do IIFE não vazam para `window` automaticamente — por isso `main.js` expõe explicitamente as usadas em `onclick=""` inline (ver Armadilha 8 no CONTEXT.md).
- **ASU** *(descontinuado em 2026-11-11, DEC-012)* — Atualizador Automático de Scripts; aplicava patches YAML (`AAMMDD-asuNNNN.yaml`) em `src/` e em anexos de DECISIONS/CONTEXT. Mantido aqui porque DEC-007/008/009 e os logs antigos o citam.
- **WO (work order)** — ordem de trabalho do chat para o Claude Code, em `meta/workorders/AAMMDD-woNNNN-desc.md`, aplicada com `/apply-wo`, e só quando se paga (CEREBRO, «Desenvolvimento no Claude Code»). Duas formas: **conferência** (método C, a padrão: o chat já gravou tudo; o Code confere inventário, sha1 e diff, gera o build, commita e empurra) e **edições** (âncora exata ou para e reporta; volta quando o alarme do método C dispara, ou sem a pasta).
- **`/apply-wo` · `/wrap` · `/sondar`** — skills do Claude Code em `.claude/skills/`: aplicar WO; fechar a tarefa (STATUS rolante, DECISIONS que só cresce, log, commit, push, relatório); passada exploratória que devolve candidatos, não veredito.
- **Método C** — divisão das raias desde 2026-11-30 (DEC-026): o chat grava tudo por troca exata; a WO, na forma «conferência», só confere e publica; o resto versiona pelo bloco de git do dono, com `git -C`. Alarme no STATUS: um erro que chegue a um commit, ou duas WOs seguidas paradas por conteúdo, suspende o método.
- **Relatório de trabalho** — `../AAMMDD-HHMM-code-vectorforge-<ato>-<alvo>.txt` na pasta-pai, gravado pelo Code ao fechar qualquer tarefa.

## Identificadores

- **`#main-svg`** — o elemento `<svg>` principal do canvas; referência invalidada após cada `doGen()` (armadilha DEC-004).
- **`#px-canvas`** — o `<canvas>` do modo Pixel Art; visível apenas quando `state.mode === 'pixel'`.
- **`#svg-holder`** — container `<div>` que envolve tanto `#main-svg` quanto `#px-canvas`; usado para posicionamento e sombra.
- **`SO` / `FG` / `FG2`** — variáveis locais em `generateContent()` com strings de atributos SVG reutilizadas pelos geradores.
- **DEC-00N** — prefixo de entrada no DECISIONS.md para decisão de arquitetura.
- **FIX-00N** — prefixo de entrada no DECISIONS.md para bug grave resolvido.
