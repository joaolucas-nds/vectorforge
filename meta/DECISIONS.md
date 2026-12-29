# DECISIONS.md — Registro de Decisões

> Arquivo que **cresce devagar**. Guarda o PORQUÊ — o que o código sozinho não conta.
> Duas naturezas: **DEC** (decisões de arquitetura/design) e **FIX** (bugs graves resolvidos, para não repetir).
> Não reescreva entradas antigas; se uma decisão for substituída, marque «SUPERADA por DEC-N» e adicione a nova.
> Quando passar de ~700 linhas, mova as mais antigas para `DECISIONS-archive.md`.

---

## DEC-001 — Arquivo HTML único, sem build e sem framework
**Data:** 2026-06-23 · **Status:** aceita — **ver nota em DEC-010:** o *output* continua sendo um `.html` único; o que DEC-010 muda é só o fluxo de desenvolvimento (agora há um build step opcional entre `src/` e `dist/`).

### Contexto
O projeto precisava ser abrível em qualquer máquina sem instalação de Node, Python ou qualquer runtime. A alternativa seria um projeto Vite/React com bundler, mas isso adicionaria fricção no setup e complicaria a distribuição como arquivo único.

### Decisão
Toda a aplicação (HTML, CSS, JS) vive em um único `vectorforge.html`. Zero dependências de runtime; única dependência externa são as fontes do Google Fonts (removível com fallback).

### Alternativas consideradas
- **React + Vite** — DX melhor, mas exige Node e processo de build; arquivo final ainda seria um bundle, não editável diretamente.
- **Web Components** — mais modular, mas sem ganho real para um app de arquivo único.

### Consequências
- Distribuição trivial: compartilhar o `.html` já é o deploy.
- Edições devem ser cirúrgicas (via ASU) para não perder rastreabilidade.
- Sem tree-shaking: todo o JS está sempre carregado (aceitável no tamanho atual ~80KB).
- Sem testes unitários nativos — testar manualmente no browser.

---

## DEC-002 — Geradores são funções puras que retornam string SVG
**Data:** 2026-06-23 · **Status:** aceita

### Contexto
Precisávamos de uma arquitetura para os geradores que fosse fácil de adicionar, testar e compor. A alternativa era manipular o DOM diretamente dentro de cada gerador.

### Decisão
Cada função geradora (`genADMedallion`, `genBQFrame`, etc.) recebe apenas parâmetros matemáticos e retorna uma string com elementos SVG. Nenhum gerador toca o DOM.

### Alternativas consideradas
- **Geradores que manipulam DOM** — mais fácil de depurar visualmente, mas acopla a lógica ao DOM e dificulta gerar thumbnails (as Variations).
- **Geradores que retornam objetos** — mais tipado, mas adiciona uma etapa de serialização desnecessária.

### Consequências
- Geradores podem ser chamados com dimensões diferentes (canvas principal vs. thumbnails 60×60) sem nenhuma mudança.
- Fácil adicionar novo estilo: criar funções geradoras + registrar em `generators` + registrar em `TYPES_BY_STYLE`.
- String concatenation pode ser lenta para geradores muito complexos (aceitável para SVG de até alguns milhares de elementos).

---

## DEC-003 — PRNG seeded (xorshift multiplicativo) para reproducibilidade
**Data:** 2026-06-23 · **Status:** aceita

### Contexto
O sistema de Variations precisa gerar 4 variações determinísticas a partir do seed atual (+0, +111, +222, +333). Sem PRNG seeded, `Math.random()` tornaria cada chamada não-reproducível.

### Decisão
Usar `mkRand(seed)` que implementa xorshift multiplicativo e retorna um closure. Cada chamada ao gerador recebe sua própria instância de PRNG com o seed correto.

### Alternativas consideradas
- **`Math.random()` puro** — simples, mas não reproducível; Variations não funcionariam.
- **`crypto.getRandomValues()`** — mais seguro, mas sem suporte a seed; inapropriado aqui.

### Consequências
- Seed idêntico + parâmetros idênticos = resultado SVG byte-a-byte idêntico sempre.
- Usuário pode anotar/compartilhar um seed para replicar um resultado específico.
- A qualidade estatística do PRNG não é criptográfica (ok — é arte procedural, não segurança).

---

## DEC-004 — `outerHTML` replacement para atualizar o canvas SVG
**Data:** 2026-06-23 · **Status:** aceita

### Contexto
Ao gerar, o `viewBox` e as dimensões do `<svg>` mudam junto com o conteúdo. Seria possível usar `innerHTML` para trocar só os filhos, mas as dimensões e o `viewBox` do elemento raiz também precisam ser atualizados.

### Decisão
`doGen()` monta a string SVG completa e faz `element.outerHTML = svgMarkup`. Após o replacement, um `setTimeout(callback, 20)` re-queries o DOM antes de chamar `fitToView()` e `generateVariations()`.

### Alternativas consideradas
- **`innerHTML` + setAttribute** — possível, mas mais verboso e propenso a deixar atributos obsoletos no elemento raiz.
- **Criar novo elemento SVG e substituir no DOM** — equivalente ao outerHTML, mas mais código.

### Consequências
- **Armadilha documentada:** qualquer referência cacheada a `#main-svg` fica inválida após `doGen()`. Sempre re-query.
- O `setTimeout(20ms)` é um timing empírico; pode falhar em máquinas muito lentas. Se o bug aparecer, aumentar ou usar `requestAnimationFrame`.

---

## DEC-005 — Modo Draw é aditivo: coloca `<g>` no SVG existente
**Data:** 2026-06-23 · **Status:** aceita

### Contexto
O modo freehand draw converte o traço do usuário em um ornamento. A decisão era se ele deveria substituir o conteúdo do canvas ou adicionar ao conteúdo existente.

### Decisão
`convertDrawToOrnament()` cria um `<g>` com o conteúdo gerado e dá `appendChild` no SVG atual — sem limpar o fundo. O resultado é composição aditiva.

### Alternativas consideradas
- **Substituir o canvas inteiro** — mais previsível, mas destrói composições anteriores; o usuário perderia o trabalho acumulado.
- **Undo stack** — ideal a longo prazo, mas complexidade não justificada na v0.1.

### Consequências
- O usuário pode compor múltiplos ornamentos desenhando várias vezes — comportamento desejável.
- O SVG exportado contém todos os elementos acumulados — também desejável.
- Não há "desfazer" — uma vez adicionado, só regerar do zero remove. (Ver IDEAS.md para undo stack futuro.)
- O export SVG exporta a composição completa, incluindo os `<g>` adicionados pelo draw mode.

---

## FIX-001 — Botão "↻ Regenerate" não sorteava seed novo
**Data:** 2026-06-30

- **Sintoma:** clicar em "↻ Regenerate" no topbar não produzia nenhuma variação visual; o resultado era idêntico ao anterior.
- **Causa raiz:** o `onclick` do botão chamava `doGen()` diretamente, que lê `state.seed` do slider atual sem alterá-lo. Sem mudança de seed, o PRNG determinístico (`mkRand`) sempre retorna a mesma sequência — o botão era, na prática, idempotente.
- **Solução:** novo handler `doGenRandom()` sorteia `state.seed = Math.ceil(Math.random() * 999)`, sincroniza o slider e o display (`#s-seed`, `#sv-seed`), e só então chama `doGen()`. O `onclick` do botão passou a apontar para `doGenRandom()`.
- **Lição:** qualquer botão de "atalho" que pareça repetir uma ação precisa ser conferido quanto a side-effects esperados (aqui, randomização) — não basta repetir a função de geração; o estado que a alimenta precisa mudar primeiro.

---

## FIX-002 — Export PNG no modo Pixel Art baixava o SVG anterior
**Data:** 2026-06-30

- **Sintoma:** no modo Pixel Art, clicar em "↓ PNG" baixava uma imagem do último SVG vetorial gerado, não do pixel art visível no canvas.
- **Causa raiz:** `xPNG()` sempre lia `#main-svg` via `getSVGString()`, sem checar `state.mode`. O Pixel Art vive num elemento `<canvas id="px-canvas">` totalmente separado (pipeline paralelo, ver Armadilha 3 no CONTEXT.md) — a função de export nunca olhava para ele.
- **Solução:** `xPNG()` agora checa `state.mode === 'pixel'` primeiro; se verdadeiro, cria um canvas intermediário, desenha `px-canvas` nele com `imageSmoothingEnabled = false` (preserva o aspecto pixelado no upscale) e exporta via `toBlob()`. Caso contrário, mantém o fluxo SVG→canvas@2x original.
- **Lição:** features que compartilham um botão de UI mas usam pipelines de dados diferentes (SVG vs Canvas 2D) precisam de despacho explícito por modo dentro da função compartilhada — confirma a Armadilha 3 já documentada no CONTEXT.md.

---

## DEC-006 — Simplex Noise seeded via `mkRand`, inicializado por geração
**Data:** 2026-06-30 · **Status:** aceita

### Contexto
O ruído branco do `mkRand()` original não tem coerência espacial: pontos vizinhos não têm valores parecidos, então não dá para gerar transições suaves (densidade crescente do centro pra borda, ondas com textura orgânica, pétalas com curvatura assimétrica natural). Era preciso um ruído gradiente.

### Decisão
Implementar Simplex Noise 2D (algoritmo de Stefan Gustavson, domínio público/MIT, ~80 linhas, zero dependências) como `snoise(x, y)`. A tabela de permutação não é fixa — `snoiseSetSeed(seed)` a reembaralha deterministicamente via `mkRand(seed)`, e é chamada no início de `generateContent()`, antes de qualquer gerador rodar.

### Alternativas consideradas
- **Perlin noise clássico** — mais conhecido, mas tem artefatos de grade quadrada visíveis em baixa frequência; Simplex é isotrópico e mais limpo para ornamentos.
- **Ruído de valor (value noise) simples** — mais barato computacionalmente, mas produz gradientes com "facetas" visíveis; pior para curvas orgânicas.
- **Biblioteca externa (ex. `simplex-noise` via npm)** — quebraria DEC-001 (zero dependências de runtime / arquivo único).

### Consequências
- **Nova armadilha:** `snoise()` só é reprodutível se `snoiseSetSeed()` rodou antes com o seed correto. Isso é garantido automaticamente dentro de `generateContent()` — mas `genPixelArt()` é um pipeline paralelo que **não** passa por `generateContent()` (ver Armadilha 3). Se um gerador de pixel art baseado em noise for adicionado no futuro, ele precisa chamar `snoiseSetSeed()` explicitamente, ou vai usar uma tabela de permutação desatualizada/imprevisível.
- Seed idêntico + parâmetros idênticos continuam produzindo SVG byte-a-byte idêntico (a garantia do DEC-003 se estende ao noise).
- Abre caminho para Flow Fields e qualquer gerador futuro que precise de campo de ruído coerente (ver IDEAS.md, F3).

---

## DEC-007 — Modelo híbrido: ASU para código, arquivo completo para documentação rolante
**Data:** 2026-06-30 · **Status:** substituída por DEC-012 (2026-11-11; antes, parcialmente por DEC-009) — o corpo abaixo é registro histórico.

### Contexto
Após o ASU funcionar bem no `vectorforge.html` (86KB, patch cirúrgico evita reenviar o arquivo inteiro), surgiu a pergunta de usar o mesmo mecanismo nos arquivos de documentação (STATUS, CHANGELOG, IDEAS, DECISIONS, CONTEXT, GLOSSARY).

### Decisão
ASU fica reservado para código (`vectorforge.html` e futuros módulos `.js`). Documentação continua sendo entregue como arquivo completo regenerado, especialmente STATUS.md, CHANGELOG.md e IDEAS.md — arquivos "rolantes" cuja edição é inerentemente holística (mover item resolvido de seção, checar que nada foi perdido ao reclassificar uma ideia) e não mapeia bem para um patch cirúrgico de uma seção isolada.

### Alternativas consideradas
- **ASU em tudo, incluindo docs** — tecnicamente viável via `type: markdown` + `replace_section` (headings de DECISIONS.md e IDEAS.md já são únicos o suficiente). Rejeitada como padrão porque o ganho de token é proporcional ao tamanho do arquivo: docs típicos têm 4–8KB, regenerar inteiro já é barato; o patch cirúrgico perderia a garantia holística (princípio 12 do CEREBRO — "nada único se perdeu") sem ganho real que compense.
- **Nunca usar ASU, nem em código** — rejeitada; já provou valor real no `vectorforge.html`, reduzindo o volume de texto reenviado a cada sessão.

### Consequências
- CONTEXT.md e GLOSSARY.md (estáveis, crescem devagar) são candidatos a reavaliar para ASU pontual no futuro, se uma edição for genuinamente isolada — mas o padrão por ora é arquivo completo para todo o conjunto de docs, sem exceção automática.
- Quando DECISIONS.md se aproximar das ~700 linhas que o próprio arquivo já prevê como gatilho de arquivamento, reavaliar: nesse porte, o cálculo de custo/benefício do ASU muda.

---

## DEC-008 — Instruções ASU entregues como arquivo para download (desvio do padrão do Kit)
**Data:** 2026-06-30 · **Status:** substituída por DEC-012 (2026-11-11) — ASU descontinuado; corpo mantido como registro histórico.

### Contexto
O CEREBRO.md (ambas as versões, original e atualizada) prescreve por padrão entregar instrução ASU como bloco `yaml` inline no chat ("Nunca arquivos soltos"). Na prática, isso expôs um ponto de fricção: copiar/colar um bloco com caracteres Unicode não-ASCII (↻, ──) em âncoras de patch tem risco real de divergência de encoding entre o que foi gerado e o que chega no disco do usuário, gerando falhas de match difíceis de diagnosticar (ver sessão de 2026-06-30, FIX da âncora do botão Regenerate).

### Decisão
Para este projeto, instruções ASU passam a ser entregues como arquivo `.yaml` para download, nomeado `AAAA-MM-DD-asuNNNN.yaml` (convenção já trazida pela atualização do Kit). Isso elimina a etapa de copiar/colar manual e também resolve, por construção, a ambiguidade de "já rodei essa instrução?" — cada tentativa vira um arquivo com nome único.

### Alternativas consideradas
- **Manter bloco inline, só evitar Unicode literal em âncoras** — parcialmente adotado de qualquer forma (boa prática permanente daqui pra frente, independente do canal de entrega), mas não resolve sozinho o problema de reaplicar a mesma instrução duas vezes por engano.
- **Manter o padrão do Kit sem desvio** — rejeitada a pedido explícito do usuário, com motivo concreto documentado acima.

### Consequências
- Esta é uma adaptação **específica deste projeto** ao padrão do Kit — registrada aqui e em IDEAS.md → Feedback para o Kit, e incorporada ao CEREBRO.md deste projeto (seção "Saída de código via ASU").
- Convenção de nome datado/numerado passa a ser obrigatória para toda instrução ASU gerada a partir de agora.

---

## DEC-009 — Escopo do ASU ampliado para docs de heading estável (DECISIONS, CONTEXT); rolantes continuam full-file
**Data:** 2026-07-03 · **Status:** substituída por DEC-012 (2026-11-11) — ASU descontinuado; corpo mantido como registro histórico.

### Contexto
A atualização do Kit trazida pelo usuário nesta data (`instrucoes-dev__template-update.txt`) formaliza uma regra que o DEC-007 original já cogitava como possibilidade futura: "ASU: editar código, doc de heading estável (DECISIONS/CONTEXT) ou trecho localizado de capítulo → instrução yaml para baixar. Escrita nova, reescrita profunda e docs rolantes (STATUS/CHANGELOG/IDEAS/HISTORY...) → arquivo inteiro." Isso amplia o escopo do ASU além do que DEC-007 permitia ("ASU é usado somente para código").

Não é um conflito acidental — é o Kit convergindo exatamente para o cenário que DEC-007 já apontava como candidato a reavaliação ("CONTEXT.md e GLOSSARY.md são candidatos a reavaliar para ASU pontual no futuro, se uma edição for genuinamente isolada").

### Decisão
Ampliar o escopo do ASU neste projeto para cobrir, além de código:
- **DECISIONS.md** — via `replace_section`/`insert_after_pattern`, exclusivamente para ANEXAR uma nova entrada `## DEC-N` ou `## FIX-N` ao final do arquivo (heading novo, não precisa reordenar nem revisar o resto). Nunca para editar uma entrada existente — isso continua exigindo arquivo completo (regra de não reescrever entradas antigas já é do próprio DECISIONS.md).
- **CONTEXT.md** — via `replace_section`/`insert_after_pattern`, exclusivamente para edições genuinamente ISOLADAS e ADITIVAS: uma nova Armadilha numerada ao final da lista, uma linha nova na Stack, uma entrada nova na tabela de Estrutura. Qualquer edição que exija reler o arquivo inteiro para garantir coerência (reordenar, resolver duplicidade, decidir o que sai) continua sendo arquivo completo.
- **STATUS.md, CHANGELOG.md, IDEAS.md, GLOSSARY.md, ROADMAP.md, HISTORICO.md** — sem mudança: continuam SEMPRE arquivo completo, por serem holísticos/rolantes (mover item entre seções, checar duplicidade, resolver o que sai). O Kit novo concorda com isso ("docs rolantes... → arquivo inteiro").

### Alternativas consideradas
- **Manter DEC-007 inalterado, ignorar a ampliação do Kit** — rejeitada; o ganho é real (DECISIONS.md deste projeto só cresce, nunca é reescrito por completo — patch cirúrgico elimina reenviar 13KB+ a cada FIX/DEC novo) e o Kit já validou a ideia com uma regra formal, não uma sugestão frágil.
- **Ampliar para TODOS os docs, incluindo rolantes** — rejeitada; STATUS/CHANGELOG/IDEAS são precisamente os casos onde a edição é holística por natureza (o próprio Kit novo os exclui explicitamente).

### Consequências
- DEC-008 (entrega sempre como arquivo `.yaml` para download) permanece válida e agora **convergiu com o padrão do Kit** — deixou de ser um desvio, o Kit adotou o mesmo default. O registro histórico do DEC-008 não é reescrito (é o motivo original, ainda válido), só deixa de ser uma "exceção" para ser a regra.
- Próxima vez que uma DEC-N ou FIX-N nova precisar ser registrada, avaliar se cabe como patch ASU (`insert_after_pattern` no final do arquivo) em vez de arquivo completo — reduz volume de texto reenviado.
- CONTEXT.md ainda é candidato conservador: só usar ASU quando a edição for comprovadamente isolada (uma armadilha nova, uma linha na stack); em caso de dúvida, arquivo completo continua sendo o padrão seguro.
- Ver seção "Saída de código via ASU" no CEREBRO.md — atualizada para refletir este escopo.

---

## DEC-010 — F3 inicia por esbuild: `vectorforge.html` dividido em módulos ES; script custom de inlining em vez de plugin HTML
**Data:** 2026-07-07 · **Status:** aceita

### Contexto
F3 tinha uma decisão pendente desde 2026-06-30: começar pelo motor L-System (ganho visual) ou pelo build step com esbuild (ganho estrutural). O usuário escolheu esbuild nesta sessão. Antes de estruturar, pesquisei as práticas atuais de bundling para o caso específico deste projeto — produzir um `.html` **único** com JS e CSS **inline**, não um `outdir` com arquivos linkados por tag, que é o caso de uso mais comum de bundlers.

### Decisão
1. **Divisão de módulos** — `vectorforge.html` (1554 linhas de `<script>`) foi dividido em:
   - `src/core/{utils,state,ui,view,generate,export}.js` — helpers matemáticos/noise, estado global, construção de UI, controles de view/zoom/draw, dispatcher central (`generateContent`) + orquestração (`doGen`), export.
   - `src/generators/{artdeco,baroque,geometric,victorian,celtic,islamic,minimal,organic,generic}.js` — um arquivo por estilo (espelha o Inventário de Geradores do CONTEXT.md), mais `generic.js` para `genDivider`/`genPattern`/`genPixelArt`/`genTextShape`.
   - `src/main.js` — entry point; importa tudo e expõe no `window` as funções referenciadas via `onclick=""` inline no HTML (ver Armadilha 8 no CONTEXT.md).
   - `src/index.html` + `src/styles/main.css` — template e CSS extraídos tal qual.
2. **Extração por parsing, não retype manual** — os corpos de função foram extraídos do `vectorforge.html` original por um parser Python de contagem de chaves/parênteses (respeitando strings, template literals e comentários), garantindo cópia byte-exata. Reescrever ~1500 linhas à mão introduziria risco real de erro de transcrição num arquivo-chave.
3. **Build: esbuild bundla, um script Node de ~60 linhas faz o inlining** — `scripts/build.js` chama `esbuild.build({ entryPoints: ['src/main.js'], bundle: true, format: 'iife' })` para produzir um único JS (mantendo o comportamento de `<script>` clássico: execução síncrona, sem `defer` de módulo), depois lê `src/index.html`, substitui os placeholders `/*__STYLES__*/` e `//__SCRIPT__` pelo CSS e pelo JS bundlado, e escreve `dist/vectorforge.html` — o mesmo arquivo único distribuível de sempre.

### Alternativas consideradas
- **`esbuild-plugin-html` / `@chialab/esbuild-plugin-html`** — plugins prontos para gerar HTML a partir de entry points. Rejeitados: são feitos para o caso comum (múltiplos arquivos de saída referenciados via `<script src>`/`<link>`), não para inlining num único arquivo; adicionariam uma dependência e uma camada de indireção para resolver algo que um script de ~60 linhas resolve de forma mais previsível e auditável.
- **Bundle em formato `esm`** — rejeitado porque um `<script type="module">` tem `defer` implícito e escopo de módulo (não vaza para `window`); trocar todos os `onclick="..."` inline do HTML para `addEventListener` teria um diff muito maior no arquivo-chave sem ganho real aqui. `iife` + `Object.assign(window, {...})` explícito preserva o HTML inalterado.
- **Divisão por camada (`dom.js`, `math.js`, `generators.js` monolítico)** em vez de por estilo — rejeitada; o Inventário de Geradores do CONTEXT.md já documenta por estilo, e a Armadilha 6 (reuso cruzado entre estilos) fica mais visível quando cada arquivo de estilo é pequeno e autocontido.

### Consequências
- **Funções expostas via `onclick=""` inline precisam estar em `Object.assign(window, {...})` em `main.js`.** Lista atual: `setMode, doGenRandom, selectStyle, selectType, selectPal, selectFont, setRatio, doGen, zoom, toggleBg, toggleGrid, toggleDraw, xSVG, xPNG, copySVG, applyVar`. Qualquer novo handler chamado via `onclick=""` no HTML (estático ou gerado em template string por `buildStyleGrid`/`buildTypeChips`/etc.) precisa entrar nesta lista, ou o clique silenciosamente não faz nada (sem erro visível). Ver Armadilha 8 no CONTEXT.md.
- **Fluxo de desenvolvimento mudou:** `npm install && npm run build` (ou `npm run watch`) agora é necessário antes de abrir o app no browser. `src/index.html` sozinho **não** é abrível diretamente (tem placeholders não substituídos) — sempre abrir `dist/vectorforge.html`.
- **`dist/vectorforge.html` continua versionado no Git** (não está no `.gitignore`) — decisão deliberada para preservar o modelo de distribuição do DEC-001 ("compartilhar o `.html` já é o deploy"). Trade-off aceito:é preciso lembrar de rodar `npm run build` e commitar `dist/` junto com mudanças em `src/`; nenhum CI garante isso ainda (projeto de mantenedor único, aceitável por ora — revisitar se o projeto ganhar colaboradores).
- **Metodologia de verificação usada, vale repetir em migrações futuras:** as 49 combinações estilo×tipo (`TYPES_BY_STYLE` inteiro) foram renderizadas via Chromium headless (Playwright) tanto no `vectorforge.html` original quanto no `dist/vectorforge.html` novo, com o mesmo seed, e comparadas byte-a-byte (SVG normalizado sem `id`/`width`/`height`, que variam por zoom). Também testados: Text→Form, Draw mode (traço → ornamento), Pixel Art (hash de pixels via `getImageData`), Export (SVG/PNG download), Regenerate (mudança de seed), Variations (4 thumbnails + `applyVar`), zoom/Fit, presets de canvas, toggle de fundo. **Essa bateria pegou 4 bugs reais antes da entrega** (todos de import faltante — ver abaixo) que um smoke-test visual manual provavelmente deixaria passar.
- **4 bugs reais encontrados e corrigidos durante a extração** (todos "esqueci de importar X no módulo Y" — risco inerente a dividir 1500 linhas em 16 arquivos):
  1. `TAU` não importado em 7 dos 9 módulos de geradores (artdeco, celtic, geometric, islamic, minimal, organic, victorian) — `genADMedallion` e outras usam `TAU` diretamente, não só via parâmetro.
  2. `starPath`/`polyPath` não importados em `islamic.js` (`genIslamicStar` usa ambos).
  3. `setStatus` não importado em `export.js` (`xSVG`/`xPNG`/`copySVG`) nem em `view.js` (`convertDrawToOrnament`) — ambos chamam `setStatus(...)` no fim, mas a função mora em `generate.js`.
  4. `genMandala` não importado em `generic.js` — é o fallback de `genTextShape()` quando a textarea de texto está vazia (`if (!text) return genMandala(...)`).
- Depois das correções, todas as 49 combinações + os fluxos extras batem byte-a-byte / hash-a-hash entre original e build, com zero erros de JS em ambos. Nenhuma lógica de gerador mudou — é reposicionamento de código puro.


---

## DEC-011 — Design do motor L-System (F3): regras classicas, mapeamento comp/sym, ajuste por bounding-box
**Data:** 2026-07-24 · **Status:** aceita

### Contexto
O ROADMAP ja fixava o "que" de F3: motor L-System com pelo menos 3 presets (arvore recursiva, Koch snowflake, Dragon curve). Faltava o "como": quais regras de reescrita usar, como mapear `comp`/`sym` (que em todo o resto do projeto tem significado geometrico consistente — densidade/simetria) para os parametros de um L-System, e como encaixar o resultado (que nasce em coordenadas locais arbitrarias da turtle) no sistema `cx,cy,sz` que todo gerador do projeto usa.

### Decisao
1. **Regras classicas de L-System** (Lindenmayer/Prusinkiewicz) em vez de inventar novas: arvore `F->FF, X->F-[[X]+X]+F[+FX]-X` (angulo 15-35 graus); Koch snowflake `F--F--F` com `F->F+F--F+F` (angulo fixo 60 graus, e o que DEFINE a curva); Dragon curve `FX` com `X->X+YF+, Y->-FX-Y` (angulo fixo 90 graus).
2. **Mapeamento de parametros**: `comp` controla iteracoes/profundidade (mais denso = mais iteracoes, mesmo papel que em todo o resto do projeto). `sym` controla o angulo de ramificacao na arvore (onde variar geometricamente faz sentido); nos outros dois presets, onde o angulo e fixo por definicao da curva, `sym` vira jitter leve (Koch) ou alternancia decorativa SO/FG (Dragon) em vez de tocar na geometria.
3. **Ajuste de bounding box via transform de grupo** (`<g transform="translate(...) scale(...)">`) envolvendo o path bruto, em vez de recalcular cada coordenada manualmente centrada em cx/cy como os outros geradores fazem ponto a ponto — mais simples e sem risco de erro de arredondamento acumulado ao longo de milhares de pontos.
4. **Teto de iteracoes do Dragon curve reduzido de 14 para 12** depois de medir que 14 iteracoes geravam um path de 256KB sem ganho visual proporcional (a string do L-System cresce de forma proxima a exponencial por iteracao).

### Alternativas consideradas
- **Angulo variavel para Koch/Dragon** (deixar `sym` controlar o angulo livremente) — rejeitada: o angulo e o que DEFINE essas curvas; varia-lo livremente produziria "outra curva", nao uma variacao da mesma, quebrando a identidade visual esperada de quem escolhe especificamente "Koch" ou "Dragon".
- **Recalcular coordenadas manualmente para centralizar** (como os outros geradores fazem com `pt(cx, cy, r, a)`) — rejeitada para este caso: a turtle graphics ja produz uma string de path completa: interceptar a emissao de cada ponto para centralizar exigiria reescrever o motor da turtle, sem beneficio real sobre um unico transform de grupo no final.

### Consequencias
- Novo estilo `botanical` (`src/generators/botanical.js`) com 3 tipos: `tree`, `koch`, `dragon` — registrado em `STYLES`/`TYPES_BY_STYLE` (`src/core/state.js`), no dispatcher (`src/core/generate.js`) e com icone proprio (`src/core/ui.js`, chave `bot`).
- Zero regressao nos 8 estilos existentes — confirmado via a mesma metodologia de comparacao headless de DEC-010 (as 49 combinacoes antigas continuam byte-a-byte identicas com o novo estilo adicionado).
- `lsystemExpand`/`turtleToPath` em `botanical.js` sao utilitarios genericos (nao amarrados a nenhum preset especifico) — reaproveitaveis se um F4/F5 quiser adicionar mais formas L-System (ex.: Sierpinski, Hilbert curve) sem duplicar o motor.
- ROADMAP F3 segue aberto: falta Flow Fields para fechar a fase.


---

## DEC-012 — Método de trabalho migra de ASU (chat + patch YAML) para modo Code (chat com pasta vinculada + Claude Code); merge do Kit v1.135.0
**Data:** 2026-11-11 · **Status:** aceita — substitui DEC-007, DEC-008 e DEC-009

### Contexto
Até aqui o projeto rodava no chat do claude.ai com o repositório chegando por mount achatado (FlatDrop) e as mudanças voltando por instrução ASU (`AAMMDD-asuNNNN.yaml`) ou arquivo inteiro para download — DEC-007/008/009 fixavam o escopo de cada canal. O dono passou a trabalhar direto no PC: o chat lê e grava na pasta do projeto, e o Claude Code roda no repositório. Junto veio o template-update do Kit v1.135.0, gerado com `Code sim · ASU nao`.

### Decisão
1. **Duas raias.** Chat (planejamento): autora inteiros CEREBRO, CONTEXT, Instruções e GLOSSARY, e escreve WOs (`meta/workorders/AAMMDD-woNNNN-desc.md`) para documento grande e vivo. Claude Code (execução): código, `npm run build`, append em STATUS/DECISIONS/CHANGELOG, aplica WOs (`/apply-wo`), fecha com `/wrap`, commita e empurra. IDEAS muda por WO. É a divisão-padrão do kit, adotada sem desvio.
2. **ASU e FlatDrop descontinuados.** Seção ASU sai do CEREBRO (sobra de modo desligado, pelo marcador do manifesto); `meta/ASU/`, `meta/README.md`, `.flatdropignore`, os `.yaml` ASU arquivados e os backups do aplicador (`zz_backups/`) foram MOVIDOS para `zz_para-excluir\` na pasta-pai, para o dono apagar.
3. **CEREBRO e Instruções refeitos sobre o pacote v1.135.0**, não remendados: o vivo era base de junho com ~40 versões de atraso; os 19 princípios eram os mesmos (o pacote só acrescentou frases a 4). Transplantado o específico deste projeto para «Técnicas específicas deste projeto». Os dois blocos «Mudanças nesta revisão» (relato) foram para `HISTORICO.md` §5. Instruções antigas (6.552 caracteres) descartadas a pedido do dono; novas com 5.515.
4. **Desvios registrados (nomes vivos mantidos):** `INSTRUCOES-PROJETO.md` (kit: `INSTRUCOES-DO-PROJETO.md`; skill `wrap` especializada para o nome real) e `meta/HISTORICO.md` (kit: `HISTORY.md`). Renomear arrastaria ponteiros em logs e DECs antigas sem ganho.
5. **Exceção pontual de raia nesta migração:** o próprio merge (STATUS, DECISIONS, CHANGELOG, IDEAS incluídos) foi gravado pelo chat, com aprovação explícita do dono, porque as skills e o `CLAUDE.md` que definem a raia do Code nasceram neste mesmo ciclo. Daqui em diante vale o item 1.

### Alternativas consideradas
- **Manter ASU para código** — rejeitada: com o Code no repositório, o patch YAML vira um intermediário que o executor não precisa; o próprio pacote vem com `ASU nao`.
- **Remendar o CEREBRO vivo seção a seção** — rejeitada: a distância de versões tornava o remendo mais arriscado (linhas revogadas espalhadas) que reconstruir sobre o pacote e transplantar o pouco que era deste projeto.
- **Manter `.flatdropignore` como canal de reserva** — rejeitada pelo dono (sem uso previsto); volta pelo template se fizer falta.

### Consequências
- `CLAUDE.md`, `.claude/settings.json` (com `npm run build`, `git log`, `date` e `../` em `additionalDirectories`), skills `apply-wo`/`wrap`/`sondar`, `meta/workorders/_TEMPLATE.md` e `meta/SPEC.md` passam a existir.
- O chat faz git só leitura (`GIT_OPTIONAL_LOCKS=0`); commit e push são do Code ou do dono.
- As Instruções no painel do Projeto (claude.ai) precisam ser recoladas a partir do arquivo do repo — a fonte é o arquivo.
- Carimbos do kit (CEREBRO, 3 skills, modelo de WO) em v1.135.0.


---

## DEC-013 — Flow Fields: disco de raio `sz`, Symmetry como cópias rotacionais, um `<path>` só
**Data:** 2026-11-11 · **Status:** aceita

### Contexto
F3 fechava com «Flow Fields como tipo novo». Faltava o como: onde o campo vive (canvas inteiro ou região), o que `comp`/`sym` significam num campo de fluxo, e como manter o SVG pequeno — a Dragon curve já tinha mostrado (DEC-011) que o tamanho da string é o gargalo antes do tempo.

### Decisão
1. **Um tipo, `flow`, só no Organic** — onde o `snoise` já mora; menor mudança que fecha o critério.
2. **Domínio = disco de raio `sz` em `(cx, cy)`**, não o canvas: casa com os geradores centrados e funciona nas miniaturas de variação, que passam `cx/cy/sz` próprios.
3. **`comp` → densidade** (30–120 partículas, 40–120 passos); **`sym` → simetria rotacional** (`folds = 1 + round(sym × 7)`), com as partículas divididas entre as cópias.
4. **Campo `θ = snoise(x/sz × 0.9, y/sz × 0.9) × π`, passo `sz × 0.015`** — escolhido por comparação visual no protótipo: `× 2π` com frequência 1,6 dava nós e quinas.
5. **Saída achatada:** um `<path>` com subpaths, cópias giradas ponto a ponto, 1 de cada 2 pontos emitido; pontos de origem em `FG` (1 a cada 4).

### Alternativas consideradas
- **Campo no canvas inteiro (`state.w`/`state.h`)** — rejeitada: desenquadra nas miniaturas, como já acontece com o `genWave`.
- **Cópias via `<g transform="rotate">` ou `<use>`** — rejeitada: `<g>` aninhado complica a importação em Figma/Canva, e `<use>` exige `id`, que colidiria entre o canvas e as 4 miniaturas presentes no mesmo DOM.
- **Variante também no Minimal** — adiada (fora de escopo da spec).

### Consequências
- Medido no protótipo (Node 22, sandbox do chat): 8.755–45.432 bytes e 1–12 ms por chamada; as 312 chaves antigas da sonda ficaram com hash idêntico. A medição na máquina do dono está no relatório de aplicação da WO 0001.
- Regra que vale para geradores futuros: **gerador não emite `id`** (o mesmo SVG é renderizado várias vezes no mesmo DOM).


---

## DEC-014 — `npm run regress`: a comparação antes/depois vira instrumento versionado com linha de base no repo
**Data:** 2026-11-12 · **Status:** aceita

### Contexto
A conferência «nenhum gerador antigo mudou» foi feita três vezes com três scripts descartáveis: Playwright/Chromium em DEC-010 e DEC-011, sonda Node + esbuild na WO 0001 (`261111-sonda-flow.mjs`, fora do repo). A regra do kit diz que sonda rodada uma segunda vez para comparar antes/depois já é instrumento sem teste — e cada nova mudança de gerador dependia de alguém lembrar de reescrevê-la.

### Decisão
1. **`scripts/regress.mjs`, versionado, chamado por `npm run regress`.** Bundla `generate.js` + `state.js` com o esbuild que já é devDependency (arquivo temporário), stub mínimo de `document`, e renderiza 53 tipos × 2 tamanhos (canvas 400, miniatura 60) × 3 jogos de parâmetros = 318 chaves.
2. **Linha de base versionada** em `scripts/regress-baseline.json`: só `sha1` (12 hex) e `bytes`, ordem estável, uma chave por linha — sem tempo de execução, para ser determinística e legível em diff.
3. **Veredito por código de saída** (instrumento dá veredito, sonda não): mudou, sumiu ou oscilou → 1; chave nova → listada, não reprova; sem linha de base → 1. `--update` regrava (e se recusa se houver não-determinismo); `--baseline <arquivo>` compara com outro arquivo (prova de vida).
4. **Mudança intencional de gerador = `--update` no mesmo commit**, com as chaves mudadas citadas no relatório — o diff da linha de base é o registro do que mudou.

### Alternativas consideradas
- **Playwright no navegador, como em DEC-010** — rejeitada como instrumento padrão: dependência pesada (Chromium) para medir o que o Node mede sozinho; os geradores são funções puras que devolvem string. Continua sendo a ferramenta para conferir o que passa pelo DOM (pixel art, Draw, export), se um dia for preciso.
- **`"type": "module"` no `package.json` para importar `src/` direto** — rejeitada: quebraria o `scripts/build.js`, que é CommonJS.
- **Linha de base fora do repo** — rejeitada: instrumento cuja referência não é versionada volta a ser sonda.

### Consequências
- Validação de código no `CLAUDE.md` e no CEREBRO passa a ser `npm run regress`; o `allow` do Code ganha `npm ci` e `npm run regress`.
- Protótipo (VM do chat, Node 22): 0,9 s; linha de base de 318 chaves com hashes idênticos aos da sonda medida na máquina do dono na WO 0001. A medição na máquina do dono está no relatório da WO 0002.
- Abre caminho para CI (backlog): o mesmo comando, num GitHub Action.
- Fica de fora o que não passa por `generateContent` (pixel art, Text→Form com texto, Draw, export) — dito na própria saída do instrumento.


---

## DEC-015 — Ciclo de exploração: prévia ao vivo, Surprise com cadeados, histórico e «Like this», num módulo que não toca gerador
**Data:** 2026-11-12 · **Status:** aceita

### Contexto
Pedido do dono (2026-11-12): gerar «um diferente do último» com um botão, aleatório para tudo, mais variações. Diagnóstico na análise `meta/analises/261112-ANALISE-exploracao-e-ux.md`: nada redesenhava sem o botão Generate, o único acaso era o seed, as variações só trocavam o seed e não havia desfazer. Referências: o ciclo «espaço gera, cadeado trava, gera de novo» do Coolors; Randomize × «Like this» (±20%) do Generative Design da Autodesk; feedback imediato e ações reversíveis (Nielsen/NN/g).

### Decisão
1. **`src/core/explore.js`** concentra o ciclo e não toca gerador: muda `state`, os controles e chama `doGen()`. `generateContent` fica igual, e o `npm run regress` prova isso (0 mudanças).
2. **Prévia ao vivo:** escolhas discretas passam por `live()` (redesenha + histórico); sliders com debounce de 120 ms e histórico ao soltar.
3. **Surprise** sorteia em unidades de slider o que não estiver travado e repete até 8 vezes para nunca devolver o estado atual; travar o tipo segura o estilo. **New seed** ignora o cadeado do seed (ação explícita).
4. **Histórico** de snapshots de parâmetros (até 60), entrando por ação — não por quadro de arraste.
5. **«Like this»:** miniatura 0 = atual; 1–3 = ±20 pontos em Complexity/Symmetry + seed novo, determinístico pelo estado.
6. **Atalhos** Espaço, R, Ctrl+Z, Ctrl+Shift+Z/Ctrl+Y — ignorados enquanto se digita.

### Alternativas consideradas
- **Manter o botão Generate e só acrescentar Surprise** — rejeitada: mantém o atrito principal (controle que não responde).
- **Guardar o SVG no histórico** — rejeitada: o snapshot de parâmetros é reproduzível (DEC-003) e ocupa bytes, não dezenas de KB por estado.
- **Variações aleatórias a cada redesenho** — rejeitada: miniaturas que mudam sozinhas atrapalham a comparação.

### Consequências
- Rótulos novos em inglês, como o resto da UI; idioma é decisão da Fase B.
- Testado no protótipo (VM do chat): 18 checagens de comportamento em jsdom sobre o `dist` real, zero erros de JS, regress 0 mudanças.

---

## FIX-003 — Canvas abria vazio quando a página carregava sem área visível
**Data:** 2026-11-12 · **Status:** resolvida

- **Sintoma:** o SVG principal aparecia com 0×0 px (medido no painel do navegador do app desktop em 2026-11-12) ou com −80 px (jsdom, sem layout); as miniaturas apareciam normalmente; clicar em Fit resolvia.
- **Causa raiz:** `fitToView()` (`src/core/view.js`) calcula o zoom por `clientWidth/clientHeight` do `#canvas-area` sem piso; com a área ainda sem tamanho (aba em segundo plano, painel oculto), o zoom ia a 0 ou negativo, e nada recalculava depois — não havia listener de `resize`.
- **Solução:** sem área útil, `fitToView()` mantém o zoom e tenta de novo no próximo quadro (até ~2 s); zoom com piso de 0,1; `initExplore()` re-enquadra em `resize` e `visibilitychange`.
- **Lição:** cálculo de layout no carregamento precisa de piso e de gatilho para recalcular; o jsdom (área 0) reproduz o caso e serve de prova de vida.


---

## DEC-016 — Fase B em português com seletor EN e mockup primeiro; ROADMAP renumerado; variedade procedural (seed vivo) vira a F5, em paralelo
**Data:** 2026-11-15 · **Status:** aceita

### Contexto
O Ponto de decisão da análise `meta/analises/261112-ANALISE-exploracao-e-ux.md` pedia três respostas ao dono, e ele as deu em 2026-11-15. No mesmo retorno ele apontou que os desenhos não variam de verdade («botanical tree é sempre praticamente o mesmo desenho, a mesma silhueta»). Medido em seguida: em 46 de 53 tipos o seed não muda nada (40 seeds → o mesmo SVG byte a byte), porque os geradores originais recebem `rnd` e não o usam.

### Decisão
1. **Interface em português, com seletor EN** (decisão do dono).
2. **Fase B começa por mockup** (decisão do dono): https://claude.ai/artifact/RVCGHQTZPrHk39ntQ7627f. A implementação só depois do retorno.
3. **ROADMAP renumerado** (decisão do dono): F4 «Exploração e Interface» (A + B), F5 «Variedade procedural» (a antiga Fase C), F6 = antiga F4 «Geometria Avançada e Persistência», F7 = antiga F5 «Export Avançado e Integrações».
4. **A F5 corre em paralelo à F4/B**, porque não dependem uma da outra (geradores × UI) e porque o «seed morto» é hoje o defeito de produto mais visível. Ela começa por um instrumento de sensibilidade ao seed (meta 53/53, hoje 7/53) e pelo lote Botânico.

### Alternativas consideradas
- **Esperar a B terminar para começar a C** — rejeitada: a B depende do retorno do dono sobre o mockup, e a falta de variedade é a queixa central dele.
- **Corrigir o seed com um truque universal em `generateContent`** (por exemplo, o seed deslocar Complexity/Symmetry) — rejeitada como solução: só imita os sliders e não muda a estrutura do desenho. A variedade real precisa de escolhas semeadas dentro de cada gerador.

### Consequências
- Cada lote da F5 muda saídas de propósito: a linha de base do regress é regravada (`--update`) no mesmo commit, e o lote fecha com roteiro visual do dono.
- O STATUS passa a listar o «seed morto» em «Quebrado / Com Problema» até a F5 fechar.


---

## DEC-017 — Instrumento de sensibilidade ao seed (catraca) e lote Botânico: L-System estocástico e famílias de curvas
**Data:** 2026-11-15 · **Status:** aceita

### Contexto
F5 (DEC-016) começa pelo que o dono apontou: a árvore tem sempre a mesma silhueta. Medido no lote: o seed muda a estrutura em 3/53 tipos e algum número em 7/53. No Botânico, a árvore ignorava o seed, o Koch usava ±2° de ângulo e o Dragon ignorava seed e Symmetry (a docstring prometia o contrário). Os três ocupavam ~40% do canvas.

### Decisão
1. **`scripts/seeds.mjs` / `npm run seeds`**: por tipo, 40 seeds com sliders fixos; conta **distintos** e **formas** (elementos + contagem de comandos por path). **Catraca** contra `scripts/seeds-baseline.json`: perder variedade reprova; ganhar pede `--update`. Meta da F5: formas>1 em 53/53.
2. **Árvore = L-System estocástico** (`lsystemExpandStochastic`, função nova): 5 regras para X, tronco que às vezes não dobra, jitter de ângulo e comprimento na turtle (parâmetro opcional novo de `turtleToPath`), inclinação ±8°. Symmetry segue = ângulo.
3. **Koch e Dragon = famílias escolhidas pelo seed** (5 curvas cada), cada uma com seu ângulo próprio e teto de iterações pelo crescimento da regra. No Dragon, **Symmetry = cópias giradas (1–4)** com orçamento de dobras; o seed também escolhe orientação e espelhamento.
4. **`FIT = 1.8`** no enquadramento do Botânico (~83% do canvas).
5. **Compatibilidade:** `lsystemExpand` e `turtleToPath` sem o parâmetro novo produzem exatamente o que produziam.

### Alternativas consideradas
- **Meta fixa no instrumento (reprovar abaixo de 53/53)** — rejeitada: reprovaria até o último lote e ninguém leria o vermelho.
- **Métrica só por hash** — rejeitada como critério: o Koch já tinha 40 hashes distintos (jitter de ±2°) com o mesmo floco; hash mede «mudou um número», não «mudou o desenho».
- **Variar o ângulo do Koch/Dragon livremente** — rejeitada (como em DEC-011): o ângulo define a curva; variar a FAMÍLIA dá curvas reconhecíveis e diferentes.

### Consequências
- Placar depois do lote: formas>1 6/53, distintos>1 9/53. Pior caso de tamanho: tree 54 KB, koch 43 KB, dragon 111 KB.
- A métrica «formas» subconta curvas de mesmo número de segmentos (Dragon: 5 famílias, «formas» = 3). O instrumento diz que não olha aparência; o roteiro visual decide.
- Os outros estilos seguem um lote cada, com o mesmo par de redes: regress (só as chaves do lote mudam) + seeds (o lote ganha formas, ninguém perde).

---

## FIX-004 — O build gerava um `dist` com o JavaScript quebrado quando o minificador produzia `$&`
**Data:** 2026-11-15 · **Status:** resolvida

- **Sintoma:** na simulação da WO 0005, o `dist/vectorforge.html` não carregava (jsdom: `SyntaxError: Unexpected token '<'`), embora `npm run build` dissesse «gerado» e o regress e o seeds passassem.
- **Causa raiz:** `scripts/build.js` (DEC-010) fazia `html.replace('//__SCRIPT__', js)`. Com string no segundo argumento, `String.replace` interpreta `$&` como «o texto casado». O código novo do `turtleToPath` levou o esbuild a chamar uma variável de `$`, e o minificado ficou com `b<$&&($=b)`: o `$&` virou `//__SCRIPT__` no meio do JS, comentando o resto da linha. O defeito existia desde julho e dependia só do nome que o minificador escolhesse.
- **Solução:** `html.replace(marcador, () => texto)` para o CSS e o JS, e o build lança erro se o HTML final não contiver o bundle e o CSS inteiros.
- **Lição:** regress e seeds testam o `src/`, não o arquivo distribuído; a sonda de interface (jsdom sobre o `dist`) foi a única rede que pegou. Virou a Armadilha 9 do CONTEXT, e a conferência das WOs que mexem em `src/` passa a incluir `grep -c "//__SCRIPT__" dist/vectorforge.html` = 0.

---

## DEC-018 — Lote 2 da F5: escolhas semeadas no Art Deco e no Geométrico, sem vazar para quem reusa
**Data:** 2026-11-16 · **Status:** aceita

### Contexto
Depois do lote 1 (DEC-017), o placar era formas>1 6/53; os 12 tipos do Art Deco e do Geométrico — os estilos mais usados — marcavam 1/1. Quatro dos geradores são compartilhados: `genADFrame` (Celta e Islâmico usam como borda), `genMandala` (Celta, Orgânico, fallback e Text→Form), `genPattern` e `genDivider` (todos os estilos, por ramo).

### Decisão
1. **Escolhas semeadas por tipo**, com `pickOne` (primitiva nova em `core/utils.js`): cada gerador sorteia de 2 a 5 eixos independentes (forma do motivo, arranjo, acabamento, miolo); o desenho original é uma das combinações. Complexity segue = densidade; Symmetry segue = eixos/lados.
2. **Gerador compartilhado só varia para o estilo dono:** `genADFrame(…, vary = false)` e `genMandala(…, vary = false)`; o dispatcher passa `true` só em `artdeco/frame` e `geometric/mandala`. Em `genDivider`/`genPattern`, só os ramos `artdeco` e `geo` chamam o PRNG; `girih` e `islamic` seguem idênticos.
3. **Primitivas novas:** `steppedDiamondPath` (zigurate) e `polygramPath` ({n/k}, com laços separados quando há divisor comum).
4. **Dois ajustes vistos no contact sheet:** o {n/k} não usa giro progressivo entre camadas (vira emaranhado; usa meio passo); os raios do leque do padrão Art Deco vão num `path` por célula (com um `<line>` por raio o pior caso dobrava, 50 → 108 KB).

### Alternativas consideradas
- **Variar os geradores compartilhados para todos** — rejeitada neste lote: mudaria Celta, Islâmico e Orgânico sem roteiro visual deles, e o regress deixaria de separar o lote do resto. Cada um ganha variedade no próprio lote.
- **Funções novas para Art Deco/Geométrico, deixando as antigas intactas** — rejeitada: duplicaria `genADFrame`/`genMandala` quase inteiros; o parâmetro opcional mantém um corpo só, e o padrão `false` garante a saída antiga.
- **Ruído nos números (raio, ângulo) em vez de escolhas** — rejeitada (como em DEC-017): muda o hash, não o desenho; a métrica «formas» e o dono pedem estrutura diferente.

### Consequências
- Placar: formas>1 6/53 → 18/53, distintos>1 9/53 → 21/53. Regress: exatamente 72 chaves mudaram (12 tipos × 6), 0 fora do lote.
- Pior caso (Complexity e Symmetry no máximo, 80 seeds, canvas 400): maior é `artdeco/pattern`, 49,6 KB (igual ao original). Em 1200, os padrões crescem com a área como antes.
- `formas` baixo em `artdeco/pattern` (4) e `geometric/tessellation` (7): a malha muda posição, não sequência de elementos — o instrumento subconta; o roteiro decide se basta (IDEAS).
- O Botânico mantém o `pickOne` local (IDEAS: unificar).

---

## DEC-019 — Lote 3 da F5: Barroco e Vitoriano, com repertório próprio onde o Vitoriano reusava o Barroco
**Data:** 2026-11-17 · **Status:** aceita

### Contexto
Placar depois do lote 2 (DEC-018): formas>1 18/53. Os 6 tipos do Barroco e 5 dos 6 do Vitoriano marcavam 1/1 (`victorian/wreath` já variava, 40/40). Medido no protótipo: `victorian/flourish` e `victorian/cartouche` chamavam `genBQAcanthus` e `genBQCartouche` com os mesmos parâmetros de `baroque/acanthus` e `baroque/cartouche` — iguais byte a byte em 40 de 40 seeds.

### Decisão
1. **Escolhas semeadas por tipo** (`pickOne`), 3 ou 4 eixos por gerador; no Barroco, o desenho original é uma das combinações.
2. **`style` em `genBQCartouche` e `genBQAcanthus`** (padrão `'baroque'`); o dispatcher passa `'victorian'` em flourish e cartouche. Cada estilo sorteia de listas próprias de variantes, então os dois tipos deixam de coincidir (0 de 40 seeds iguais).
3. **Primitivas novas:** `spiralPath` (voluta) e `shellFanPaths` (concha em leque).
4. **Ajuste visto no contact sheet:** a folha de acanto lobado sumia de tão fina; os lóbulos ficaram ~2× mais fundos.

### Alternativas consideradas
- **`vary` como no lote 2** — rejeitada aqui: os dois estilos que reusam estão no MESMO lote, então ligar a variação para os dois é seguro; o problema era outro (cópia), e o que o resolve é repertório por estilo.
- **Funções vitorianas separadas (`genVicFlourish`, `genVicCartouche`)** — rejeitada: duplicaria a estrutura (caule e folhas; escudo, remates e crista); o `style` troca só as listas.

### Consequências
- Placar: formas>1 18/53 → 29/53, distintos>1 21/53 → 32/53. Regress: exatamente 66 chaves mudaram (11 tipos × 6), 0 fora do lote.
- Pior caso: maior é `baroque/frame` em canvas 1200, 34,1 KB.
- O acanto/flourish continua ocupando ~1/3 da altura do canvas, como desde a v0.1.0 (IDEAS).

---

## DEC-020 — A meta de variedade passa a ser a silhueta; piloto do esqueleto semeado em 4 tipos
**Data:** 2026-11-17 · **Status:** aceita

### Contexto
Depois do lote 3 (DEC-019), o dono ainda sentia pouca variedade [relatado pelo dono, 2026-11-17]. A análise `meta/analises/261117-ANALISE-variedade-silhueta.md` mediu, com uma sonda rasterizada fora do repo, que fora do Botânico o seed trocava detalhes dentro do mesmo contorno (silhueta 2–16% contra 42–66%) — e que a métrica `formas` do `npm run seeds` premiava essa troca. O dono escolheu: régua de silhueta + piloto do esqueleto semeado nos 4 tipos de silhueta mais parada.

### Decisão
1. **`scripts/silhouette.mjs`**: ocupação de uma malha 16×16 a partir da geometria do SVG (paths com M L H V Q C A Z, círculos, elipses, retângulos, linhas, polylines; `translate`/`scale` em `<g>`); `silhouetteChange` = média de 1 − IoU entre todos os pares. O `npm run seeds` ganha a coluna `silhueta%`, a catraca passa a cobrar também a silhueta, e o resumo conta `silhueta>=25%`.
2. **Meta de 25%** (`SIL` no `seeds.mjs`): o limiar que separa, na tabela medida, os tipos que o dono via variar dos que ele achava parados. O critério de conclusão da F5 passa a ser 53/53 com silhueta ≥ 25%.
3. **Esqueleto semeado** — o seed escolhe a COMPOSIÇÃO (contorno, escala, arranjo, desvio de contagem); contorno como r(a) (`contourRadius`/`contourPath`), seguido por anéis, pontas e nós. Piloto: `artdeco/medallion`, `artdeco/pattern` (campo + escala da célula), `geometric/mandala` (com `vary`), `geometric/symbol`.
4. **A mandala sem `vary` faz as mesmas contas na mesma ordem** — Celta/Orgânico/Text→Form ficam byte a byte iguais (o regress confere).

### Alternativas consideradas
- **Modificadores universais primeiro** (análise, opção B) — não escolhida pelo dono: mais rápida, mas genérica; fica para depois e fora do seed.
- **Régua por raster** (ImageMagick/jsdom) — rejeitada como instrumento: dependência nova e lenta; a sonda rasterizada continua fora do repo, só para calibrar.

### Consequências
- Silhueta (régua / raster, 40 / 12 seeds): medallion 25,8 / 29,8 · pattern 41,9 / 43,5 · mandala 29,7 / 30,2 · symbol 33,2 / 33,1. `silhueta>=25%`: 6/53 → 10/53. `formas>1` segue 29/53.
- Calibragem: Spearman 0,771 contra a sonda rasterizada. Divergência conhecida: divisores (0% na régua, 30–40% no raster) — o traço fica numa faixa de duas linhas da malha, e só a espessura rasterizada cruza a fronteira de célula.
- Tamanho (pior caso, canvas 400): pattern 75 KB (antes 50), mandala 33, medallion 26, symbol 6. Em 1200, o padrão vai de 362 a 561 KB (célula 0,8×) — IDEAS.
- Se o roteiro do piloto convencer, a receita volta aos 19 tipos dos lotes 2 e 3 e é o padrão dos lotes 4–7.

---

## DEC-021 — Lote 4 da F5: Celta e Islâmico com geradores próprios e esqueleto semeado
**Data:** 2026-11-18 · **Status:** aceita

### Contexto
Depois do piloto (DEC-020, roteiro 1–6 ok), o dono escolheu «parados primeiro» [relatado pelo dono, 2026-11-18]. Os 12 tipos do Celta e do Islâmico marcavam 1/1/0%. Seis deles emprestavam geradores de outros estilos — `celtic/border` e `islamic/border` a moldura Art Deco, `celtic/medallion` a mandala, `celtic/spiral` a espiral do Orgânico, `celtic/knotwork` o próprio nó, `islamic/medallion` a mesma estrela do `star` — e `islamic/girih` e `islamic/pattern` tinham a mesma silhueta em 40 de 40 seeds.

### Decisão
1. **Geradores próprios** para os seis tipos emprestados: `genCelticBorder`, `genCelticMedallion`, `genCelticKnotwork`, `genCelticSpiral`, `genIslamicBorder`, `genIslamicMedallion`. Os emprestados seguem iguais para quem os usa.
2. **Esqueleto semeado desde o início** nos 12 (contorno, escala, arranjo, campo, proporção), com escolhas de detalhe por cima; nos quatro que já eram do estilo (`genCelticKnot`, `genCelticCross`, `genIslamicStar`, `genArabesque`), o desenho original é uma das variantes.
3. **`girih` e `islamic` em `genPattern`:** motivos próprios, campo e escala de célula como o Art Deco; as listas do `girih` vêm em outra ordem para o mesmo seed não dar o mesmo desenho nos dois tipos (0 de 40 silhuetas iguais).
4. **Fita** (duas linhas paralelas) como traço celta; cruzamento por cima/por baixo fica fora.

### Alternativas consideradas
- **Variar os geradores emprestados com `vary`** — rejeitada: daria variedade, mas a borda celta continuaria uma moldura Art Deco e o medalhão celta, uma mandala geométrica.
- **Seed separado por tipo** (ex.: misturar o nome do tipo no seed) para descolar girih de pattern — rejeitada: mudaria a regra «mesmo seed + mesmos parâmetros = mesma arte» para todo o app; reordenar as listas resolve localmente.

### Consequências
- Placar: formas>1 29/53 → 41/53, distintos>1 32/53 → 44/53, silhueta>=25% 10/53 → 22/53. Regress: exatamente 72 chaves mudaram, 0 fora do lote.
- Pior caso (canvas 400): `islamic/pattern` 81,6 KB, `islamic/girih` 73,9 KB. Em 1200, ~600 KB (antes 316) — IDEAS.
- Restam parados Minimal e Orgânico (12 tipos sem formas>1); os 19 tipos dos lotes 2 e 3 ainda variam só no detalhe.

---

## DEC-022 — Anti-repetição no sorteio: melhor de K candidatos por silhueta + escolhas do gerador
**Data:** 2026-11-19 · **Status:** aceita

### Contexto
«Em 10 cliques eu vi a mesma coisa umas 2-3 vezes» [relatado pelo dono, 2026-11-18]. O R e o Surprise sorteavam sem olhar o que já tinha sido mostrado; em 51 dos 53 tipos, mais de 80% das sessões de 10 cliques repetiam uma silhueta. O dono decidiu fazer a anti-repetição com uma coluna `caras` no instrumento [relatado pelo dono, 2026-11-19]; a análise `meta/analises/261119-ANALISE-anti-repeticao.md` mediu o custo, simulou o R e o Surprise e achou que a silhueta 16×16 não vê o motivo (concordou com o olho em 7 de 16 pares). O dono aprovou a opção A e as marcações da §5 [relatado pelo dono, 2026-11-19].

### Decisão
1. **R e Surprise escolhem entre até 12 candidatos** (`pickNovel` em `explore.js`), sorteados como antes (mesmos cadeados), com orçamento de ~30 ms (sempre pelo menos 2). Fica o que menos repete as **últimas 10 imagens do histórico**.
2. **«Repete» = dois sinais, não um limiar:** mesma silhueta (IoU ≥ 0,8 na malha 16×16) OU mesma tupla de escolhas do `pickOne` no mesmo tipo; as duas juntas pesam o dobro. Empate: o mais distante (fração de escolhas diferentes + 1 − IoU).
3. **Registrador de escolhas** em `pickOne` (`recordChoices`): anota índices sem consumir número do PRNG — saída idêntica. O Botânico passa a usar o `pickOne` de `core/utils.js`.
4. **Uma régua só:** `occupancy`/`silhouetteChange` saem de `scripts/` para `src/core/silhouette.js`; o `npm run seeds` importa de lá pelo bundle.
5. **Fora:** «Like this» (é «parecido com este» por definição), Text→Form com texto e Pixel Art (o candidato não representa o que o `doGen` desenha) — nesses, o sorteio de antes. Seed continua 1–999.
6. **`caras` e `escolhas` no `npm run seeds`: informativas**, em 200 seeds, sem catraca, sem meta, fora da linha de base.

### Alternativas consideradas
- **Só silhueta (critério c)** — rejeitada: mesmo ganho de silhueta e metade do ganho em escolhas (17 contra 31 tipos sem repetir a combinação em 10 cliques), e confunde motivos diferentes no mesmo contorno.
- **Mitchell puro (maior distância mínima)** — rejeitada: piora com poucas caras (2 caras: 29,5 pares contra 20,1 do critério escolhido).
- **«Saco embaralhado» das combinações** — adiada: zero repetição até esgotar, mas exige que cada gerador aceite a combinação de fora.
- **Régua de igualdade melhor** (malha fina, folga de célula, estrutura de elementos) — nenhuma passou de 10/16 contra o olho; fica no IDEAS.
- **Catraca em `caras`** — rejeitada por ora: régua que não reproduz o olho vira meta errada (a lição do `formas`, DEC-020).

### Consequências
- Simulado (R, 999 seeds, 2.000 sessões): repetição de silhueta < 50% em 9/53 tipos (antes 1/53) e de escolhas em 31/53 (antes 11/53), a 0,2 pares do piso teórico; Surprise sem nada travado: 81% → 0%. Medido no `dist` (jsdom): `artdeco/pattern` e `celtic/spiral` 100% → 8%; `geometric/symbol` e `celtic/knot` → 64%.
- **Não cria caras:** os 19 tipos de silhueta única continuam repetindo; quem resolve são os lotes da F5. A anti-repetição faz cada cara nova aparecer na hora.
- Custo: +30 ms no clique típico e +60 ms no pior (padrão em canvas 1200), medidos em jsdom; no browser, o roteiro do dono (1–9 ok, item 7 = tempo do R em canvas 1200) não notou atraso [relatado pelo dono, 2026-11-19].
- Escolha discreta nova em gerador precisa passar pelo `pickOne`, ou fica invisível para a anti-repetição.

---

## DEC-023 — Lote 5a da F5: Minimal com esqueleto semeado
**Data:** 2026-11-20 · **Status:** aceita

### Contexto
O dono escolheu a frente A, Minimal + Orgânico com esqueleto [relatado pelo dono, 2026-11-20]. Os 6 tipos do Minimal marcavam 1/1/0% e 1 cara: com a anti-repetição (DEC-022), o R não tinha o que alternar neles. O chat dividiu a frente em duas WOs (5a Minimal, 5b Orgânico), porque os dois estilos têm natureza diferente. `symbol` e `mark` usavam o mesmo gerador; `line` era o `genDivider('min')`, cuja linha cheia é comum a todos os estilos; `glyph` sem texto era um `<text>` ✦, invisível à régua.

### Decisão
1. **Esqueleto semeado nos 6 tipos** (contorno, arranjo, campo, comprimento, direção, escala, posição), com o desenho de antes como variante onde cabe.
2. **`genMinimalSymbol(…, kind)`**: `symbol` e `mark` com repertórios próprios (como o `style` do DEC-019).
3. **`genMinLine` próprio** para `minimal/line`; o ramo `'min'` do `genDivider` fica sem uso, e o divisor dos outros estilos não muda.
4. **`glyph` sem texto = sinal assêmico** de traços (haste, bojo, barra, diagonal, gancho, ponto); com texto, o desenho de sempre.
5. **Identidade:** poucos traços de uma espessura, muito vazio, no máximo um acento cheio.

### Alternativas consideradas
- **Caracteres ornamentais sorteados no `glyph`** (✧ ❋ ✺…) — rejeitada: dependem da fonte do sistema e a régua não vê `<text>`.
- **Variar o ramo `'min'` do `genDivider`** — rejeitada: a linha cheia do topo da função é de todos os estilos; mexer nela vaza para fora do lote.
- **Um lote só com Minimal + Orgânico** — trocado por duas WOs: o Orgânico pede outro tipo de trabalho (esqueleto por cima de ruído contínuo).

### Consequências
- Placar: formas>1 41/53 → 47/53, silhueta>=25% 22/53 → 28/53; silhueta do Minimal 57–78%. Regress: exatamente 36 chaves mudaram, todas `minimal/*`.
- Caras (200 seeds): circle 18, mark 80, symbol 82, line 19, grid 50, glyph 162 — com a anti-repetição, o R deixa de repetir na maioria.
- Pior caso (canvas 400): `grid` 41,4 KB. `dist` 108,1 → 115,8 KB.
- Resta o Orgânico (lote 5b) e o esqueleto nos 19 tipos dos lotes 2 e 3.

---

## DEC-024 — Lote 5b da F5: Orgânico com esqueleto semeado
**Data:** 2026-11-21 · **Status:** aceita

### Contexto
Segunda metade da frente A [relatado pelo dono, 2026-11-20 e 2026-11-21]. `spiral`, `flower`, `mandala` e `phyllotaxis` marcavam silhueta 0% (1 cara); `leaf`, `branch`, `wave` e `flow` variavam pelo ruído dentro do mesmo contorno (12–27%). `organic/mandala` reusava a `genMandala` geométrica, que também serve ao Geométrico (com `vary`), ao fallback do dispatcher e ao Text→Form vazio.

### Decisão
1. **Esqueleto semeado nos 8 tipos** — arranjo, hábito de crescimento, composição, envelope, orientação, escala — por cima do ruído Simplex, que segue dando a textura.
2. **`genOrganicMandala` própria;** a `genMandala` não muda (o regress confere: 0 chaves fora de `organic/*`).
3. **Identidade:** curvas, crescimento, nada de quina reta; os sliders mantêm o papel (Complexity = densidade, Symmetry = repetição radial).

### Alternativas consideradas
- **Passar `vary` à `genMandala` no Orgânico** — rejeitada: a mandala continuaria geométrica (mesma lição do lote 4, DEC-021).
- **Só trocar o contorno da mandala dentro do mesmo disco** — medida e descartada: 4 contornos deram silhueta 10%; o que move a miniatura é escala, proporção e forma aberta (meia mandala).

### Consequências
- Placar: formas>1 47/53 → 52/53, silhueta>=25% 28/53 → 35/53; silhueta do Orgânico 37–73%. Regress: exatamente 48 chaves mudaram, todas `organic/*`.
- Pior caso (canvas 400): `flow` 105,2 KB; o resto ≤ 56,2 KB. `dist` 115,8 → 124,3 KB.
- Frente A concluída. Restam na F5 os 18 tipos dos lotes 2 e 3 abaixo de 25%.

---

## DEC-025 — Merge do Kit de Contexto v1.135.0 → v1.162.1
**Data:** 2026-11-25 · **Status:** aceita

### Contexto
O projeto estava no kit v1.135.0 (carimbos do CEREBRO, das 3 skills e do modelo de WO). Chegou na pasta-pai o pacote `261125-kcm-update-dev-v1.162.1/` (nicho Desenvolvimento; modos: Code sim, ASU, compartilhado e skills-do-nicho não). O pacote v1.151.0 de 2026-11-18 não foi fundido: o dono o tirou da pasta-pai [relatado pelo dono, 2026-11-25], e o v1.162.1 contém as mudanças dele. O pacote foi gerado com o perfil em branco (nome e sistema operacional vazios); o dono escolheu seguir com ele e transplantar os dois campos (opção B, 2026-11-25), em vez de regerar.

### Decisão
1. **CEREBRO e Instruções fundidos sobre o pacote** — a base é o arquivo do pacote. Transplantados do vivo: os 8 itens de «Técnicas específicas deste projeto», o nome `HISTORICO.md`, a nota do CMD em «Commit pronto ao final» e a seção «Ambiente (sistema operacional)»; nas Instruções, o título «Projeto: Vectorforge», `HISTORICO.md` e a linha do Windows. Do pacote saíram só as 2 linhas que os transplantes substituem em cada arquivo (no CEREBRO, o marcador vazio de «Técnicas» e a linha `HISTORY.md` da tabela; nas Instruções, o título genérico e a linha `HISTORY.md`). Instruções: 5.515 → 5667 caracteres (`LC_ALL=C.UTF-8 wc -m`).
2. **`meta/GUIA-DO-KIT.md` novo, do kit, inteiro.** As quatro seções que saíram do CEREBRO (template-update, canal de reserva, sonda e correspondência) moram nele; nenhuma tinha linha própria deste projeto (conferido frase a frase: das 899 frases do CEREBRO vivo, 740 ficam no resultado, 147 estão só no GUIA e 12 são texto antigo do kit que o pacote reescreveu).
3. **Skills, modelo de WO e LOG-TEMPLATE do pacote**, com uma exceção local: a skill `wrap` cita `INSTRUCOES-PROJETO.md` (nome vivo, DEC-012).
4. **Linhas revogadas do manifesto (4 termos):** nenhuma instrução viva com o comportamento revogado; 34 linhas de grep, todas justificadas (relato, contraste, termo do produto ou texto igual ao do pacote).
5. **Desvios registrados:** `.flatdropignore` não volta (FlatDrop descontinuado, DEC-012); `SETUP.md` não é criado (o README cobre o ambiente); o `CLAUDE.md` mantém os comandos reais deste projeto e alinha o fecho vermelho às skills — cartão `AskUserQuestion`, menu numerado só como reserva —, ao contrário do `CLAUDE.md` do pacote, que ainda manda «menu numerado».

### Alternativas consideradas
- **Regerar o pacote com o perfil preenchido** — o remédio que o manifesto recomenda; o dono preferiu transplantar, porque são 2 campos e nenhum outro arquivo gerado aqui depende deles.
- **Fundir partindo do vivo** — rejeitada pela regra do pacote: partir do vivo só soma (o merge não sabe subtrair), e o projeto estava 27 versões atrás.

### Consequências
- Carimbos do kit (CEREBRO, GUIA, 3 skills, modelo de WO) em v1.162.1.
- O CEREBRO vai de 106.955 para 94033 bytes: as quatro seções movidas estão no GUIA.
- O CONTEXT ganha «Build e validação», que a seção nova «A rede deste projeto» do CEREBRO procura lá.
- O merge fecha quando o dono colar as Instruções fundidas no painel do Projeto; até lá, o painel segue com o texto anterior.

---

## DEC-026 — Método C e merge do Kit v1.162.1 → v1.170.0
**Data:** 2026-11-30 · **Status:** aceita — **emenda DEC-012** na divisão das raias

### Contexto
Duas cartas do KCM (2026-11-27 e 2026-11-28) trouxeram os pacotes v1.169.0 e v1.170.0; a segunda substitui a primeira, que não foi fundida. O v1.170.0 vem com um `_DELTA.md` (v1.162.1 → v1.170.0, mesmo nicho, modos e perfil): 23 arquivos, 8 com mudança, 115 linhas. O pacote traz o **método C** (kit v1.168.0) como proposta, a fundir só com o sim do dono. Até aqui vigorava a divisão de DEC-012: o chat escrevia inteiros CEREBRO, CONTEXT, Instruções e GLOSSARY, e STATUS, DECISIONS e IDEAS mudavam por WO com âncora, aplicada pelo Code.

### Decisão
1. **Método C adotado** [relatado pelo dono, 2026-11-30: «Método C: adotado, funda o v1.170.0 inteiro»]. O chat grava na pasta tudo o que entra no commit — código e documentos, STATUS e DECISIONS inclusive — por troca exata (script, ocorrência única, sobre o arquivo lido do disco no turno); arquivo novo vai inteiro. A WO só existe quando se paga — passo que o chat não roda, git arriscado, lote grande, ou `.claude/` — e vem na forma «conferência»: o Code confere inventário, sha1, `numstat` e o diff inteiro, gera o build, valida, commita e empurra, e não escreve em doc. Fora disso, o dono versiona pelo bloco de git (`git -C "<pasta do repo>"` em cada linha).
2. **Alarme permanente:** um erro que chegue a um commit, ou duas WOs seguidas paradas por conteúdo, suspende o método — a seguinte vai na forma «edições» e o dono decide. Contador no STATUS («Em progresso», linha do Kit).
3. **Merge do v1.170.0 pelo `_DELTA.md`**, por fusão de três vias (base = pacote v1.162.1 arquivado; outro lado = pacote v1.170.0; vivo = o repositório). 6 conflitos, todos resolvidos sem pergunta: o nome do projeto (fica «VectorForge»/«Vectorforge»), o fecho vermelho do `CLAUDE.md` (fica o do pacote, que agora diz o mesmo que o nosso), o nome `INSTRUCOES-PROJETO.md` na skill `wrap` (fica o vivo, DEC-012), a lista do `allow` (união: o pacote + `npm`/`node` deste projeto), o parágrafo «Commit pronto» e a linha do Windows (ficam os do pacote). A seção «Ambiente», que agora vem no pacote, tinha entrado duplicada: fica a do pacote, na posição dele. O CEREBRO resultante é o pacote v1.170.0 mais exatamente os transplantes deste projeto (os 8 itens de «Técnicas» e o nome `HISTORICO.md`); os títulos `##` do CEREBRO e das Instruções batem com os do pacote.
4. **Varredura da troca de método:** 4 pontos vivos ainda descreviam o método antigo — 3 no CONTEXT (fluxo de trabalho, raias, arquivos críticos) e 1 no GLOSSARY (a skill `wrap` com «append») —, trocados; o GLOSSARY ganha «Método C» e a WO com as duas formas.

### Alternativas consideradas
- **Manter «doc por WO» e fundir o v1.170.0 sem o método C** — oferecida ao dono com o desvio registrado; recusada por ele. O argumento a favor era o segundo par de olhos do Code ao posicionar cada âncora; no C ele vira a conferência de inventário, sha1 e diff inteiro.
- **Fundir o v1.169.0 e depois o v1.170.0** — desnecessário: o v1.170.0 o substitui (carta 02).

### Consequências
- Ciclo só de doc deixa de custar uma sessão do Code: vira bloco de git do dono. Lote de código continua por WO (build, regress e seeds no Windows), na forma «conferência».
- O merge desta DEC já vai por WO de conferência (WO 0021: lote grande e `.claude/`).
- Carimbos do kit (CEREBRO, GUIA, 3 skills, modelo de WO) em v1.170.0. Instruções: 5.667 → 5.663 caracteres.
- O merge fecha quando o dono colar as Instruções no painel do Projeto.

---

## DEC-027 — Lote B1 da F5: Art Deco e Geométrico com esqueleto semeado
**Data:** 2026-12-01 · **Status:** aceita

### Contexto
Frente B [relatado pelo dono, 2026-11-23]: os 18 tipos dos lotes 2 e 3 seguiam abaixo de 25% de silhueta. O lote B1 cobre os 8 do Art Deco e do Geométrico (medido em `1be0b14`: artdeco corner 20,6 · divider 10,3 · frame 4,3 · ornament 22,6; geometric divider 0,0 · frame 10,1 · star 19,1 · tessellation 11,2). As molduras ocupam a borda do canvas — trocar detalhe ali não mexe na miniatura —, e os divisores compartilhavam uma linha-base fixa.

### Decisão
1. **Esqueleto por tipo** (spec `specs/261201-esqueleto-b1.md`): canto — arranjo × escala; divisores — comprimento e número de linhas × escala do miolo (no Geométrico, também corrente e ziguezague); molduras — caixa × parte desenhada (no Geométrico, também anel circular, `geoRingFrame`); ornamento — escala × proporção; estrela — arranjo × escala; tesselação — campo × escala da célula.
2. **Compartilhados (DEC-018/019):** a linha-base do `genDivider` deixa de ser comum e vai para cada ramo — barroco, vitoriano e o ramo genérico continuam desenhando a mesma linha primeiro; o `genPattern` ganha o esqueleto no ramo `'geo'`, com a lista de campos em outra ordem; o `genADFrame` só varia com `vary = true`.
3. **Molduras numa caixa menor** vão dentro de `<g transform="translate(…)">`, forma que a régua de silhueta já lê (o Botânico usa).

### Alternativas consideradas
- **Moldura só com o detalhe mais pesado** (cantos maiores, mais filetes) — descartada: qualquer moldura de página ocupa a mesma borda, e a silhueta não muda.
- **Proporção do ornamento achatando um eixo** — medida e descartada na folha de contato: as células encostavam numa listra de «código de barras»; ficou só esticar um eixo (silhueta 47,1% → 38,3%, ainda acima da meta).

### Consequências
- Placar: silhueta>=25% 35/53 → 43/53; formas>1 52/53 (igual). Regress: 46 chaves mudaram, todas dos 8 tipos.
- Pior caso (Complexity 1 · Symmetry 1, canvas 400): tessellation 61,4 KB; o resto ≤ 35,5 KB.
- Restam abaixo de 25% os 10 tipos do lote B2 (Barroco + Vitoriano).

---

## DEC-028 — Lote B2 da F5: Barroco e Vitoriano com esqueleto semeado
**Data:** 2026-12-01 · **Status:** aceita

### Contexto
Último lote da frente B [relatado pelo dono, 2026-11-23]: os 10 tipos do Barroco e do Vitoriano abaixo de 25% de silhueta (medido em `8ab1264`: baroque cartouche 18,8 · divider 21,8 · frame 10,5 · medallion 7,6; victorian cartouche 21,7 · divider 0,0 · flourish 21,6 · frame 9,6 · medallion 8,9 · wreath 5,4). Três geradores são compartilhados: `genDivider` (todos os estilos), `genBQCartouche` (os dois estilos do lote) e `genBQAcanthus` (o `victorian/flourish`, no lote, e o `baroque/acanthus`, fora dele, já em 31,1%).

### Decisão
1. **Esqueleto por tipo** (spec `specs/261201-esqueleto-b2.md`): divisores como no B1, mais a linha em curva; cartelas — proporção × escala, nos dois estilos, com listas em outra ordem; molduras — caixa × parte, como no B1; medalhão barroco — proporção da oval × escala; medalhão vitoriano — escala × montagem; flourish — haste alta · curta · par · trio; coroa — forma × escala × miolo (antes ela não tinha escolha semeada nenhuma).
2. **Compartilhados (DEC-018/019):** no `genDivider`, a linha fixa fica só no ramo genérico; no `genBQAcanthus`, a haste vira uma função interna que o Barroco chama uma vez, sem sortear o arranjo — o regress confere `baroque/acanthus` igual.
3. **Medalhão vitoriano com folga:** a escala começou em 0,65 · 0,85 · 1 e deu 28,3% (6 caras); abriu para 0,5 · 0,75 · 1 (36,9%, 8 caras), para não ficar no fio da meta.

### Alternativas consideradas
- **Moldura especial por estilo** (oval barroca, arco vitoriano) — deixada de fora: caixa × parte já deu ~80% nas duas, e a moldura especial custava um desenho novo de cantos e bordas.
- **Flourish deitado ou na diagonal** — descartado: a régua de silhueta não lê `rotate` em `<g>`, e girar à mão cada ponto da haste era refazer o gerador.

### Consequências
- Placar: silhueta>=25% 43/53 → 53/53 — **os 53 tipos variam a miniatura com o seed**; formas>1 52/53 (igual). Regress: 56 chaves mudaram, todas dos 10 tipos.
- Pior caso (Complexity 1 · Symmetry 1, canvas 400): flourish 24,3 KB; o resto ≤ 19,6 KB.
- A frente B da F5 fecha com o roteiro do dono do B2.

---

## DEC-029 — F4/B: interface em quatro lotes, com dicionário PT/EN, fundo da paleta e `npm run ui`
**Data:** 2026-12-22 · **Status:** aceita

### Contexto
A spec `specs/261222-interface-nova.md` deixou três pontos ao dono, e ele aceitou as três recomendações («Sim às três recomendações») [relatado pelo dono, 2026-12-22].

### Decisão
1. **Nomes dos tipos traduzidos no PT** (medalhão, moldura, divisor…), afastando-se do mockup, que os deixava em inglês. Os ids internos e o nome do arquivo exportado seguem em inglês, para não quebrar histórico, link nem script de ninguém.
2. **O fundo da paleta passa a valer.** `PALETTES[].bg` existia e ninguém lia. O botão de fundo alterna paleta → branco → preto.
3. **A sonda de interface vira instrumento versionado:** `scripts/ui.mjs`, `npm run ui`, com `jsdom` como dependência de desenvolvimento. Roda sobre o `dist/`, depois do build.
4. **Quatro lotes, com a fundação antes do layout:** v0.16.0 fundação e consertos · v0.17.0 layout de desktop · v0.18.0 estados, link, favoritos e paleta · v0.19.0 celular.
5. **Um dicionário só** (`src/core/i18n.js`): o HTML aponta a chave por atributo, o JS chama `t()`. Trocar o idioma não redesenha a arte.

### Alternativas consideradas
- **Layout primeiro, textos depois** (a ordem que estava no STATUS) — rejeitada: cada rótulo novo nasceria duas vezes, e a troca grande sairia sem rede.
- **Traduzir com biblioteca** — rejeitada: DEC-001 (zero dependência de runtime), e são 131 textos.

### Consequências
- O fundo do SVG e do PNG muda em 7 das 8 paletas; quem quer branco escolhe no botão. Nenhum gerador mudou: `npm run regress` com 0 mudanças.
- `npm ci` instala cerca de 40 pacotes a mais (medido; a spec estimava 60).
- A sonda antiga `../261112-sonda-ui/behave.cjs` procura textos em inglês e deixa de servir ao `dist` atual.

---

## FIX-005 — Texto → Forma cobria a palavra com um disco preto e aceitava HTML
**Data:** 2026-12-22 · **Status:** resolvida

- **Sintoma:** o texto aparecia atrás de um círculo preto; digitar `<b>&` desmontava o desenho.
- **Causa raiz:** `doGen` chamava `genTextShape` com o atributo de traço vazio, e um `<circle>` sem `fill` nasce preto. O texto entrava cru na string do SVG.
- **Solução:** o desenho principal e as miniaturas passam pela mesma função (`renderSnapshot`), que monta o traço da paleta; o texto é escapado (`escapeXml`). O anel cresceu e a letra encolhe até caber nele — antes a palavra era mais larga que o anel.
- **Lição:** o caminho com texto não passa pelo `generateContent`, então o regress nunca o viu, e o próprio instrumento dizia isso («não olhado: Text→Form com texto»). O que o instrumento declara que não olha precisa de outra rede.

---

## FIX-006 — O PNG exportado saía cortado, e o tamanho do SVG dependia do zoom
**Data:** 2026-12-22 · **Status:** resolvida

- **Sintoma:** num canvas de 400×400 em tela de 1440×900, o PNG trazia só o canto superior esquerdo do desenho, ampliado; com zoom menor, sobrava uma faixa transparente. O SVG saía com `width="776"`.
- **Causa raiz:** `getSVGString` copiava o elemento da tela, cuja largura e altura são multiplicadas pelo zoom, e o `xPNG` desenhava essa imagem no tamanho dela, não no do canvas.
- **Solução:** a cópia exportada recebe a largura e a altura do canvas, e o `drawImage` também.
- **Lição:** o elemento que está na tela carrega estado de visualização. Exportar é montar de novo a partir do estado, não fotografar a tela.

---

## FIX-007 — Miniaturas de 18 tipos mostravam só um recorte do desenho
**Data:** 2026-12-22 · **Status:** resolvida

- **Sintoma:** em molduras, divisores, padrões, bordas, `swag`, `line`, `grid` e `wave`, as miniaturas saíam em branco ou com um pedaço do desenho.
- **Causa raiz:** `generateVariations` pedia o desenho numa caixa de 60×60, mas esses geradores ocupam `state.w`×`state.h` por conta própria.
- **Solução:** a miniatura desenha no canvas de verdade e reduz pelo `viewBox`, com traço mínimo para não sumir. O `npm run ui` compara a silhueta dela com a do desenho nos 53 tipos, em dois formatos de canvas.
- **Lição:** gerador que lê tamanho do estado global ignora a caixa que recebe por parâmetro. Quem o chama em outra escala muda a escala por fora.

---

## DEC-030 — Layout de desktop da F4/B: seções recolhíveis, dica própria e histórico em miniaturas
**Data:** 2026-12-22 · **Status:** aceita

### Contexto
Lote 2 da spec `specs/261222-interface-nova.md`, sobre o mockup aprovado (DEC-016). O layout antigo tinha controles em `div` clicável, que o teclado não alcança, e textos de 8 a 9 px abaixo do contraste mínimo.

### Decisão
1. **Três colunas e uma faixa** embaixo do desenho; o painel Info sai, e o que ele dizia vai para a barra acima do desenho.
2. **Dica própria** (`src/core/tips.js`), no lugar do `title` do navegador, que só atende o mouse: aparece também com o foco do teclado, e o mesmo texto vira o nome ou a descrição do controle para o leitor de tela.
3. **Espaço depende de como o foco chegou.** Depois de um clique, continua surpreendendo; em botão alcançado por Tab, aciona o botão.
4. **Só os sliders são relidos da tela.** Seed e canvas vêm do `state`: um número digitado pela metade não entra num redesenho disparado por outro controle.
5. **Histórico como imagem, pintado quando a rajada de cliques para** (160 ms); cada miniatura é desenhada uma vez e guarda o próprio canvas.
6. **O desenho rola quando o zoom passa da tela.** Antes as bordas ficavam inalcançáveis.
7. **Janela estreita empilha** (até 860 px), com o desenho primeiro — provisório, até o lote 4.

### Alternativas consideradas
- **Miniaturas do histórico como SVG vivo** — medida e descartada: 218 ms por clique em tesselação de 1200 px, contra 143 ms da versão anterior.
- **Canto arredondado no desenho**, como no mockup — descartado: o recorte custava cerca de 45 ms por clique em tipo pesado.
- **`title` do navegador** — descartado: não aparece com o foco do teclado.

### Consequências
- Custo por clique igual ao de antes: 43 a 135 ms (v0.15.0: 56 a 129 ms), nos mesmos quatro casos.
- O texto do Texto → Forma ainda não faz parte do histórico: voltar a um glifo com texto usa o texto atual. Entra no lote 3, com o retrato completo do desenho.

---

## DEC-031 — Retrato único do desenho: histórico, link e favoritos; controles sem efeito; paleta harmônica
**Data:** 2026-12-22 · **Status:** aceita

### Contexto
Lote 3 da spec `specs/261222-interface-nova.md`. Histórico, link e favoritos precisam guardar a mesma coisa, e o histórico não guardava texto, fonte, fundo nem modo. Oito pontos em três arquivos de gerador liam a paleta atual direto da tabela, o que quebraria com cores próprias.

### Decisão
1. **Um retrato só** (`snapshot()` em `src/core/state.js`, 14 campos), usado por histórico, variações, link e favoritos. `withSnapshot()` desenha qualquer retrato com o canvas e as cores dele.
2. **Paleta por função:** `palette()` atende as 8 prontas (índice) e a própria (`traço-acento-fundo` em hexadecimal). Gerador nunca mais lê `PALETTES[state.pal]`.
3. **Link no `#` do endereço,** com todo valor passando por lista permitida ou faixa. O que não se lê cai no padrão, com aviso.
4. **Favorito é o texto do link,** não o SVG: lista pequena, e arquivo importado passa pela mesma validação. Teto de 200.
5. **Revisão dos geradores (`ART_REV`)** gravada em link e favorito, em vez da versão do app: só sobe quando um desenho antigo muda, para o aviso não aparecer à toa. O `npm run ui` cobra a cada mudança da linha de base do regress.
6. **Controle sem efeito:** tabela só com o que nunca age no tipo (`src/core/inert.js`), conferida contra os geradores pelo `npm run ui`. Texto no desenho e pixel art têm motivo próprio.
7. **Paleta aleatória** por intervalos do círculo de cores, com contraste traço × fundo de pelo menos 4,5:1 conferido no sorteio. É um botão; o Surpreender segue nas 8 prontas.

### Alternativas consideradas
- **Guardar o SVG no favorito** — rejeitada: até 120 KB cada, contra ~110 bytes, e SVG importado de arquivo seria conteúdo de terceiros na página.
- **Avisar pela versão do app** — rejeitada: todo link antigo acusaria mudança a cada lançamento.
- **Desabilitar pelo desenho atual** (medir a cada redesenho) — rejeitada: apagaria e acenderia a cada seed.

### Consequências
- Mudar um gerador muda o que links e favoritos antigos mostram; quem regravar a linha de base decide se sobe `ART_REV`.
- Ornamento feito à mão não cabe no link; os avisos dizem isso. Ele deixou de trocar o seed do desenho.
- Regress com 0 mudanças: a troca de `PALETTES[state.pal]` por `palette()` não altera nenhuma saída.

---

## FIX-008 — Link colado logo depois de um redesenho podia ser ignorado
**Data:** 2026-12-22 · **Status:** resolvida (antes de ir ao ar)

- **Sintoma:** o `npm run ui` falhou uma vez em muitas rodadas. Repetindo só aquele grupo: 9 falhas em 69.
- **Causa raiz:** o endereço é atualizado 250 ms depois do desenho. Se alguém colava um link nesse intervalo, a atualização o apagava antes de a página lê-lo.
- **Solução:** a atualização só grava se o endereço ainda é o que a página conhece. O teste dispara a atualização atrasada no instante exato, em vez de depender da sorte.
- **Lição:** falha intermitente de teste se investiga até a causa. Esta era metade defeito do produto, metade teste com espera fixa; repetir até passar teria escondido a primeira.

---

## DEC-032 — Tela compacta: desenho em cima, abas embaixo, um HTML só
**Data:** 2026-12-25 · **Status:** aceita

### Contexto
Lote 4 da spec `specs/261222-interface-nova.md`, o último da F4/B. Desde a v0.17.0 o celular empilhava os painéis, sem abas e com alvos pequenos.

### Decisão
1. **O mesmo HTML e os mesmos controles,** rearranjados por CSS. As abas Estilo · Forma · Cor · Exportar só escolhem que parte dos dois painéis aparece. O JS (`src/core/compact.js`) cuida da aba e de levar o seletor Vetor/Pixel art para a aba Estilo.
2. **Onde vale:** até 860 px de largura, ou até 1000 px com até 500 px de altura (celular deitado). A spec dizia 760 px; indo a 860, o arranjo provisório da v0.17.0 sai e não sobra um terceiro layout.
3. **O desenho tem prioridade na altura:** o painel fica com 28% da tela (168 a 300 px) e rola. Ferramentas em duas colunas ao lado do desenho, que não fica embaixo delas quando enquadrado.
4. **Alvo de 44 px sempre que o ponteiro é o dedo** (`pointer: coarse`), inclusive em tablet no layout largo.
5. **Eventos de ponteiro no modo Desenhar:** um código só para mouse, dedo e caneta.
6. **Zoom escolhido não se perde** quando a janela muda de tamanho; sem escolha, reenquadra.

### Alternativas consideradas
- **Página separada para celular** — rejeitada: dois lugares para mudar a cada controle novo.
- **Página que rola inteira** — rejeitada: o desenho sairia da tela enquanto se mexe num controle.
- **Ferramentas embaixo do desenho, como no computador** — rejeitada: gastaria 52 px de altura, e ao lado do desenho sobra largura.

### Diferenças em relação ao mockup
As ferramentas (zoom, fundo, grade, desenhar), que ele não mostrava, entram ao lado do desenho, que por isso tem 278 px de largura em 390, e não 358. O histórico em miniaturas não aparece no celular; desfazer e refazer continuam.

### Consequências
- A condição da tela compacta está no CSS e no JS; o `npm run ui` reprova se divergirem.
- Seção nova no painel precisa de `data-tab`, senão some no celular; também conferido.

---

## FIX-009 — Favoritos não gravados sumiam no clique seguinte
**Data:** 2026-12-25 · **Status:** resolvida

- **Sintoma:** com o armazenamento do navegador cheio, o favorito aparecia na tela, com o aviso de que valia até fechar a aba, e sumia ao salvar ou remover outro.
- **Causa raiz:** antes de cada mudança a lista era relida do disco, para respeitar outra aba. Se a última gravação tinha sido recusada, o disco estava atrasado e apagava o que só a memória sabia.
- **Solução:** depois de uma gravação recusada, a memória manda, até uma gravação dar certo.
- **Origem:** achado pelo Claude Code na leitura do diff da WO 0026.
- **Lição:** o teste cobria o armazenamento bloqueado por inteiro, e não o que lê mas não grava. São duas falhas diferentes.

---

## DEC-033 — Modificadores por fora do gerador, desligados por padrão; o primeiro é o «Repetir»
**Data:** 2026-12-26 · **Status:** aceita

### Contexto
Análise `meta/analises/261225-ANALISE-modificadores.md`, opção 1 aprovada pelo dono [relatado pelo dono, 2026-12-26]. A Simetria não age em 32 dos 53 tipos, e o traço é sempre contínuo.

### Decisão
1. **Controle novo, desligado por padrão, em vez de mexer na Simetria.** Nenhum desenho, link ou favorito antigo muda; `ART_REV` não sobe.
2. **«Repetir»** (`src/core/repeat.js`): espelho, giro, anel e grade, de 2 a 8 cópias (o espelho são sempre 2). O retrato ganha um campo só, `rep` (`ring-6`), que vai no link como `a=` e só quando ligado.
3. **As cópias se ajustam ao contorno real do desenho,** contando o que passa da borda do canvas. No anel, cada uma cabe na própria fatia; no giro, as cópias entram nos vãos da simetria que o desenho já tem.
4. **Cópias de verdade, não `<use>`,** porque há relato de que o Figma não o importa. Para o arquivo não pesar demais, saem menos cópias quando ele passaria de cerca de 400 KB, e a tela avisa.
5. **Surpreender repete em 1 a cada 4 sorteios,** com cadeado próprio, e não sorteia o giro nos 12 tipos em que ele embola. À mão, tudo fica disponível.
6. **O regress passa a cobrir 4 arranjos por tipo:** 212 chaves novas; as 318 antigas não mudaram.

### Alternativas consideradas
As da análise: a Simetria comandar as cópias (mudaria 32 tipos e os links deles); reescrever os geradores; eco (só fica bem em moldura).

### Diferenças em relação à análise
O espelho virou um par, desenho e reflexo lado a lado. Por cima do próprio desenho, como no protótipo, ele só mudava 14 tipos.

### Consequências
- Mudar `repeat.js` muda desenhos salvos com cópias: vale a mesma regra do gerador (`ART_REV`, Armadilha 11).
- Repetir custa tempo por clique: em desenho pesado, até 141 ms contra 38 ms sem repetir [medido por instrumento, Chrome]. Sem repetir, o tempo é o da v0.19.0.
- O próximo modificador (traço) entra no mesmo lugar, por fora de `drawArt`.

---

## DEC-034 — Estilo do traço e tremido: dois controles, aplicados elemento por elemento
**Data:** 2026-12-26 · **Status:** aceita

### Contexto
Lote 2 da análise `meta/analises/261225-ANALISE-modificadores.md` (DEC-033). O brief de 2026-12-26 deixou duas perguntas, com recomendação do chat; o dono mandou seguir com as duas recomendações [relatado pelo dono, 2026-12-26].

### Decisão
1. **Tremido é um controle à parte, com intensidade,** e não um quinto estilo: combina com tracejado, pontilhado e duplo. O retrato ganha dois campos, `line` e `wob`; no link, `l=` e `z=`, só quando ligados.
2. **Sorteio independente no Surpreender:** 1 a cada 4 mexe no traço, à parte do 1 a cada 4 do Repetir. Um sorteio só decide entre tracejado, pontilhado, duplo e tremido; em 1 a cada 4 linhas mudadas, ela também treme. O duplo não é sorteado em `artdeco/ornament` e `organic/phyllotaxis`, feitos de contas miúdas.
3. **Por fora do gerador, dentro de `drawArt()`** (`src/core/stroke.js`): vale para desenho, miniatura, cópia do Repetir e ornamento feito à mão. Desligado, o texto do SVG é o mesmo; `ART_REV` não sobe.
4. **Tamanho do padrão proporcional à espessura de cada elemento.** Traço curto demais para mostrar o padrão fica contínuo.
5. **Duplo: linha engrossada mais um miolo na cor do fundo,** elemento a elemento e sem preenchimento. O miolo tem a classe `gap`, e trocar o fundo o repinta sem redesenhar, o que apagaria o ornamento à mão. Acento preenchido fica simples.
6. **Tremido move os pontos de verdade,** por um campo de ruído (`snoise`, com o seed do desenho) que mora no canvas: linhas que se encontram continuam se encontrando, mesmo dentro de grupo girado. Perto da borda ele diminui, para a moldura não sair do canvas.
7. **Letra não treme** (`<text>` não tem pontos), e a tela diz isso. Os estilos valem para ela.

### Alternativas consideradas
- **Tracejado herdado de um grupo, com medida única** (o protótipo) — rejeitado: traço fino e grosso no mesmo desenho pediam medidas diferentes, e conta miúda virava farelo.
- **Duplo em duas passadas do desenho inteiro** (o protótipo) — rejeitado: o miolo aparecia como linha fantasma por cima de áreas cheias, e o preenchimento translúcido saía dobrado.
- **Redesenhar ao trocar o fundo** (previsto na análise) — rejeitado: apagaria os ornamentos feitos à mão.

### Consequências
- No SVG exportado, o vão do duplo é uma linha na cor do fundo, não um buraco: quem apagar ou trocar o fundo noutro programa precisa recolorir a classe `gap`.
- Mudar `stroke.js` muda desenhos salvos com traço: vale a regra do gerador (`ART_REV`, Armadilha 11).
- Tempo por clique [medido por instrumento, Chrome]: desligado, o da v0.20.0. Em desenho pesado, mediana de até 84 ms com um traço (49 ms sem). Duplo, tremido e anel de 6 juntos: 218 a 269 ms, pior caso 573 ms.
- Não medido: como Figma, Canva, Illustrator e Inkscape abrem os traços. É item do roteiro do dono.

---

## FIX-010 — Miniatura do histórico saía com o fundo anterior
**Data:** 2026-12-26 · **Status:** resolvida

- **Sintoma:** depois de trocar o fundo, a nova entrada do histórico aparecia com a cor de antes. Clicar nela abria o desenho certo.
- **Causa raiz:** o histórico reaproveita a miniatura «Atual» já desenhada. Trocar o fundo repintava a miniatura na tela, mas não a cópia guardada em texto.
- **Solução:** `repaintBg()` atualiza a tela e a cópia no mesmo lugar.
- **Lição:** repintar sem redesenhar exige achar todas as cópias do desenho. Existia desde a v0.17.0, e nenhum teste olhava a cor da última miniatura.

---

## DEC-035 — Acabamento antes da pausa: fontes embutidas, licença MIT, testes no GitHub, SVG do pixel art
**Data:** 2026-12-29 · **Status:** aceita

### Contexto
F5 fechada. O dono quer deixar o projeto descansar e pediu o lote de acabamento [relatado pelo dono, 2026-12-29].

### Decisão
1. **Fontes em `src/fonts/`, embutidas pelo build,** só com os caracteres de PT e EN (63 KB). Inter 400, 500 e 600, DM Mono 500 e Fraunces 500 (só as letras do nome). Licença OFL, sem nome reservado, guardada ao lado.
2. **Licença MIT, em nome de `joaolucas-nds`** [escolha do dono, 2026-12-29].
3. **GitHub Actions** roda regress, seeds, build, ui, e confere que o `dist` versionado é o que o `src/` gera [escolha do dono, 2026-12-29]. Só leitura: não publica nada.
4. **«Baixar SVG» no pixel art exporta os pixels,** em vez de ficar desabilitado: um path por cor, já na medida do canvas.
5. **`.gitattributes`** com LF em todo texto.

### Alternativas consideradas
- **Continuar com o Google Fonts** — rejeitada: sem internet a tela mudava de letra, e cada visita avisava um terceiro.
- **Fonte do sistema** — rejeitada: mais leve, mas muda a aparência aprovada em cada computador.

### Consequências
- Texto novo na interface com caractere fora de PT e EN cai na fonte do sistema: refazer o recorte se isso acontecer.
- Os três avisos do `npm audit` ficam: são do esbuild e do jsdom, só de desenvolvimento, e não vão no arquivo distribuído. Atualizar pede saltar versões maiores; fica para quando o projeto voltar.
- Navegadores [medido por instrumento, 2026-12-29]: Chrome 159, Firefox 162 e WebKitGTK 2.52 desenham os mesmos 106 casos byte a byte, sem erro. O Safari de verdade, num Mac ou iPhone, segue sem teste do chat.

---

## FIX-011 — Miniatura de desenho pontilhado em branco no WebKit
**Data:** 2026-12-29 · **Status:** resolvida

- **Sintoma:** no WebKit, o favorito e a entrada do histórico de um medalhão pontilhado apareciam vazios.
- **Causa raiz:** o ponto era um traço de comprimento quase zero com ponta redonda. Com a linha abaixo de 1 px na tela, esse motor não desenha a ponta, e não sobra nada.
- **Solução:** na miniatura, o ponto é um quadradinho da largura da linha. O desenho e o SVG exportado não mudam.
- **Lição:** a bateria automática deu verde nos três motores; o defeito só apareceu na captura. E a primeira hipótese (comprimento pequeno demais) foi derrubada pela medição antes de virar conserto.
