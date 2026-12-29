# CONTEXT.md — VectorForge

> Arquivo **estável**. O assistente lê ao abrir cada conversa para se ambientar.
> Muda pouco: só em alteração estrutural (stack, arquitetura, escopo, nova armadilha descoberta).
> Mantenha enxuto — descreve o que o projeto É, não o que está acontecendo agora (isso é o STATUS).

---

## Mudanças nesta revisão (2026-07-07)

F3 abriu pelo build step (esbuild) — ver DEC-010 para o ADR completo. Esta revisão do CONTEXT.md reflete:
- **Estrutura do Projeto** reescrita: `vectorforge.html` deixou de ser o único artefato editável. Agora há `src/` (16 módulos ES) + `scripts/build.js` + `dist/vectorforge.html` (gerado, mas versionado). O `vectorforge.html` na raiz **não existe mais** — foi substituído por essa árvore.
- **Stack Tecnológica**: Node.js + esbuild entram como dependência de **desenvolvimento** (build time). O *runtime* do app entregue ao usuário final continua zero-dependência — isso não é uma reversão do DEC-001, é uma camada nova por cima dele.
- **Nova Armadilha 8**: funções chamadas via `onclick=""` inline no HTML precisam ser expostas explicitamente em `window` a partir de `main.js`.
- **Inventário de Geradores**: cada linha agora também aponta o arquivo `.js` onde a função mora.

---

## Visão Geral

VectorForge é um gerador procedural de arte vetorial que roda inteiramente no browser, sem servidor e sem instalação (para o usuário final). O usuário escolhe um estilo artístico, um tipo de saída e ajusta parâmetros matemáticos; a ferramenta gera SVG limpo exportável diretamente para Figma, Inkscape, CorelDraw, Affinity Designer e Canva. Resolve a escassez de ornamentos, frames, divisores e símbolos procedurais de alta qualidade disponíveis livremente e customizáveis, que profissionais de design precisam com frequência.

---

## Stack Tecnológica

- **Runtime (o que o usuário final abre):** JavaScript (ES2020, bundlado num único IIFE) + HTML5 + CSS3, tudo inline em `dist/vectorforge.html`. Zero dependências de runtime — igual a sempre.
- **Desenvolvimento (só para quem edita o código-fonte):** Node.js + esbuild (`^0.24`) como devDependency, via `npm run build` / `npm run watch`. Ver DEC-010.
- **Fontes:** Inter, DM Mono e Fraunces em `src/fonts/`, recortadas para PT e EN e embutidas no `dist` pelo build (DEC-035). O runtime não pede nada à internet.
- **Persistência:** `localStorage` do navegador, só para favoritos, idioma e preferências da tela; o desenho mora no link.
- **Deploy:** `dist/vectorforge.html`, abrível diretamente no browser (`file://`) ou via qualquer servidor estático. **Não** é o `src/index.html` — esse é só o template com placeholders, não abrível sozinho.
- **Build / tooling:** esbuild bundla `src/main.js` (formato IIFE) → um script Node (`scripts/build.js`) injeta esse JS + o CSS de `src/styles/main.css` no template `src/index.html` → `dist/vectorforge.html`. O Claude Code edita os arquivos de `src/` direto e roda o build (DEC-012).

---

## Build e validação (a rede deste projeto)

> Lida pela seção «A rede deste projeto» do CEREBRO. Os comandos e as regras de uso estão no `CLAUDE.md` («Build / validação») e em «Técnicas específicas» do CEREBRO; aqui fica só o mapa.

- **Rede automática:** `npm run regress` — compara todas as combinações estilo×tipo com a linha de base e sai 1 se uma saída antiga mudou (DEC-014). `npm run seeds` — catraca de variedade por tipo; sai 1 se algum tipo PERDER variedade (DEC-017, meta de silhueta em DEC-020). `npm run ui` — abre o `dist/` em jsdom e confere o comportamento da interface, depois do build (DEC-029).
- **Linha de base:** `scripts/regress-baseline.json` e `scripts/seeds-baseline.json`, regravadas com `-- --update` no MESMO commit da mudança intencional.
- **Build:** `npm run build` gera `dist/vectorforge.html` (versionado, DEC-010). Conferência do artefato: `grep -c "//__SCRIPT__" dist/vectorforge.html` = 0 (Armadilha 9) — o regress e o seeds testam `src/`; quem abre o `dist/` é o `npm run ui`.
- **No GitHub:** `.github/workflows/testes.yml` roda a rede inteira a cada envio e confere que o `dist` é o que o `src/` gera (DEC-035).
- **Na tela, pelo dono:** todo gerador novo ou ajustado pede roteiro visual do dono; nenhum instrumento vê aparência.
- **O que o ambiente do chat não roda:** o Windows do dono e o Safari de verdade. Chrome, Firefox e WebKitGTK rodam no ambiente do chat e servem para captura e medição (receita no `LEIA.md` das ferramentas, desde 2026-12-29); se «presta», quem diz é o roteiro do dono.

---

## Estrutura do Projeto

```
vectorforge/
├── src/
│   ├── index.html              # Template HTML: placeholders /*__STYLES__*/ e //__SCRIPT__
│   ├── styles/
│   │   └── main.css            # CSS extraído do vectorforge.html original, sem mudanças
│   ├── core/
│   │   ├── utils.js            # TAU, f, mkRand, snoise/snoiseSetSeed, pt/polyPath/starPath/curvePath,
│   │   │                        #   pickOne + recordChoices (registrador das escolhas, DEC-022)
│   │   ├── state.js            # state (mutável), STYLES, TYPES_BY_STYLE, PALETTES, FONTS
│   │   ├── i18n.js              # todos os textos da interface, PT e EN; t(), setLang (DEC-029)
│   │   ├── tips.js              # dica dos controles (mouse e teclado) e nome para leitor de tela: setTip() (DEC-030)
│   │   ├── panels.js            # seções recolhíveis, resumos, proporções, preferências lembradas (vf-ui)
│   │   ├── link.js              # retrato ↔ endereço (#s=…): encode/decode com lista permitida, syncAddress (DEC-031)
│   │   ├── favs.js              # favoritos em localStorage (vf-favs): cada um é o texto do link; .json
│   │   ├── harmony.js           # paleta aleatória: randomPalette(), contrast()
│   │   ├── inert.js             # controles que nunca agem num tipo, e o motivo: whyInert()
│   │   ├── toast.js             # aviso visível com ação opcional
│   │   ├── compact.js           # tela compacta (celular): abas, seletor de modo, isCompact() (DEC-032)
│   │   ├── repeat.js            # «Repetir»: cópias por fora do gerador, repeatArt(); campo rep do retrato (DEC-033)
│   │   ├── stroke.js            # estilo do traço e tremido, elemento por elemento: strokeArt(); campos line e wob (DEC-034)
│   │   ├── ui.js                # grades de escolha (<button aria-pressed>): buildStyleGrid/buildTypeChips/buildPalettes/
│   │   │                        #   buildFontChips/paintCanvasSize + select*/setRatio/setMode + sliders
│   │   ├── view.js              # zoom/fitToView/applyZoom/toggleBg/toggleGrid/updateGrid + modo Draw
│   │   ├── generate.js          # generateContent() (dispatcher central) + doGen/doGenRandom/
│   │   │                        #   generateVariations/applyVar/updateInfo/setStatus
│   │   ├── export.js            # getSVGString/xSVG/xPNG/copySVG
│   │   ├── explore.js           # ciclo de exploração: surprise/newSeed/locks/undo/redo/«Like this»/prévia ao vivo (DEC-015)
│   │   │                        #   + anti-repetição do R/Surprise: pickNovel, melhor de até 12 candidatos (DEC-022)
│   │   └── silhouette.js        # silhueta por geometria do SVG (malha 16×16, IoU) — anti-repetição e `npm run seeds` (DEC-020, DEC-022)
│   ├── fonts/                   # fontes da interface (.woff2) e a licença delas, OFL.txt (DEC-035)
│   ├── generators/
│   │   ├── artdeco.js · baroque.js · geometric.js · victorian.js
│   │   ├── celtic.js · islamic.js · minimal.js · organic.js
│   │   ├── botanical.js         # motor L-System (lsystemExpand/turtleToPath) + tree/koch/dragon (DEC-011)
│   │   └── generic.js           # genDivider, genPattern, genPixelArt, genTextShape
│   └── main.js                  # Entry point: importa tudo, expõe funções em window, roda o init
├── scripts/
│   ├── build.js                 # esbuild (bundle IIFE) + inlining de CSS/JS no template → dist/
│   ├── regress.mjs              # instrumento de regressão dos geradores (`npm run regress`, DEC-014)
│   ├── regress-baseline.json    # linha de base versionada: 1 chave estilo/tipo/tamanho/seed por linha
│   ├── seeds.mjs                # instrumento de sensibilidade ao seed (`npm run seeds`, catraca, DEC-017);
│   │                            #   colunas informativas caras/escolhas em 200 seeds (DEC-022); silhueta vem de src/core/
│   ├── ui.mjs                   # instrumento da interface (`npm run ui`, jsdom sobre o dist/, DEC-029)
│   └── seeds-baseline.json      # linha de base: distintos/formas/silhueta por tipo em 40 seeds
├── package.json                 # devDependencies: esbuild, jsdom. Scripts: build, watch, regress, seeds, ui
├── LICENSE                      # MIT
├── .gitattributes               # todo texto em LF
├── .github/workflows/testes.yml # testes a cada envio
├── .gitignore                   # node_modules/ ignorado; dist/vectorforge.html NÃO (ver DEC-010)
├── dist/
│   └── vectorforge.html         # O ARQUIVO QUE O USUÁRIO ABRE. Gerado por `npm run build`, mas versionado.
├── meta/                        # Kit de Contexto (este conjunto de arquivos .md)
│   ├── CEREBRO.md · CONTEXT.md · STATUS.md · DECISIONS.md · CHANGELOG.md · IDEAS.md
│   ├── ROADMAP.md · GLOSSARY.md · HISTORICO.md · LOG-TEMPLATE.md
│   ├── SPEC.md                  # modelo de spec de feature (sob demanda; specs/ nasce no 1º uso)
│   └── workorders/              # WOs chat→Code (AAMMDD-woNNNN-desc.md) + _TEMPLATE.md
├── logs/                        # Log do dia (AAAA-MM-DD.md) — pasta irmã de meta/, não aninhada
├── .claude/                     # settings.json (permissões) + skills/{apply-wo,wrap,sondar}
├── CLAUDE.md                    # guia raiz do Claude Code (build, validação, push/relatório)
├── INSTRUCOES-PROJETO.md        # Instruções do Projeto — fonte; o painel do claude.ai é cópia
├── index.html                   # redirect da raiz para dist/vectorforge.html (GitHub Pages)
└── README.md                    # apresentação pública: o que é, como abrir (Pages), estilos, dev
```

**Fluxo de trabalho a partir de agora:** editar arquivos em `src/` (nunca `dist/vectorforge.html` diretamente — seria sobrescrito no próximo build), rodar `npm run build` (ou deixar `npm run watch` rodando), testar `dist/vectorforge.html` no browser. Desde 2026-11-30 vale o método C (DEC-026): o chat grava código e documentos na pasta por troca exata e testa numa cópia do HEAD; o Claude Code gera o build, confere, valida e publica pela WO de conferência quando ela se paga (`meta/workorders/`, `/apply-wo`); fora disso, o dono versiona pelo bloco de git.

---

## Como o pipeline de geração funciona (CRÍTICO)

O fluxo central é: **parâmetros → `generateContent()` → SVG string → `outerHTML` replacement → DOM**. Isso não mudou com a modularização — só onde o código mora.

```
doGen()                                    [src/core/generate.js]
  ├── lê controles do DOM (comp, sym, sw, fill, seed, w, h, pal)
  ├── chama generateContent(style, type, cx, cy, sz, ...)
  │     └── despacha para o gerador correto via tabela `generators[style][type]`
  │           └── gerador retorna string com elementos SVG (paths, circles, lines...)  [src/generators/*.js]
  ├── monta svgMarkup (string completa com <rect bg> + content)
  ├── faz outerHTML replacement no #main-svg
  └── setTimeout(20ms) → re-query do DOM → fitToView() + generateVariations()
```

**Por que `outerHTML` replacement e não `innerHTML`:** o `#main-svg` em si precisa trocar de `viewBox` e dimensões quando o canvas muda de tamanho. Trocar só o conteúdo interno não funcionaria para mudanças de proporção.

**Por que `setTimeout` após replacement:** o `outerHTML` remove o elemento do DOM e insere um novo; referências antigas ficam inválidas. O timeout garante que o browser termine o parse antes de re-querying com `document.querySelector('#svg-holder svg')`.

**PRNG seeded (`mkRand`):** usa xorshift multiplicativo. Seed idêntico + parâmetros idênticos = resultado idêntico sempre. É o que torna o histórico (desfazer/refazer) e as variações «Like this» reproduzíveis: cada um guarda só o snapshot dos parâmetros, não o SVG (DEC-015).

**Simplex Noise (`snoise`, desde v0.2.0):** ruído gradiente com coerência espacial — ao contrário do `mkRand()` (ruído branco), pontos vizinhos no espaço produzem valores parecidos, permitindo transições suaves (curvatura orgânica, densidade crescente, perturbação de ondas). `snoiseSetSeed(seed)` reembaralha a tabela de permutação deterministicamente e é chamada automaticamente no início de `generateContent()` — todo gerador SVG tem noise reproducível sem esforço extra. Ver DEC-006.

**Gerador de pixel art:** usa Canvas 2D API num `<canvas id="px-canvas">` oculto em modo vector. Não compartilha estado com o SVG — é um pipeline paralelo ativado por `setMode('pixel')`. **Importante:** por não passar por `generateContent()`, este pipeline não chama `snoiseSetSeed()` — se um gerador de pixel art baseado em noise for adicionado no futuro, a chamada precisa ser feita explicitamente (ver Armadilha 7).

---

## Arquitetura — pontos-chave

- **Runtime final é um arquivo único autocontido** (`dist/vectorforge.html`) — sem build no lado do usuário, máxima portabilidade. O *código-fonte* agora é modular; o *artefato distribuído* não mudou. Ver DEC-001 + DEC-010.
- **Geradores são funções puras** — recebem parâmetros, retornam string SVG; não tocam o DOM. Ver DEC-002.
- **Seed para reproducibilidade** — `mkRand(seed)` retorna closure PRNG; seed igual = arte igual. Ver DEC-003.
- **`outerHTML` replacement para atualizar o canvas** — necessário para trocar `viewBox`; requer re-query pós-replace. Ver DEC-004.
- **Modo draw (freehand) acumula `<g>` no SVG existente** — não regera; é aditivo por design. Ver DEC-005.
- **Duas raias, método C: o chat grava tudo o que entra no commit — código e documentos, STATUS e DECISIONS inclusive — por troca exata; o Claude Code gera o build, confere, valida, commita e empurra quando a WO se paga, e escreve só o relatório na pasta-pai.** ASU descontinuado. Ver DEC-012 (substitui DEC-007/008/009) e DEC-026.
- **Bundle IIFE + `window` explícito para handlers `onclick=""`** — o bundler não vaza funções para o escopo global como um `<script>` clássico fazia; `main.js` expõe a lista fixa de funções que o HTML referencia inline. Ver DEC-010 e Armadilha 8.

---

## Inventário de Geradores (referência rápida — evita abrir os módulos para orientação)

Todo gerador segue a assinatura `gen*(cx, cy, sz, comp, sym, rnd, SO, FG, [FG2], sw)` e retorna string SVG. `SO`/`FG`/`FG2` são strings de atributos (ver GLOSSARY.md). Despacho central em `generateContent()` (`src/core/generate.js`) → `generators[style][type]`.

| Estilo | Arquivo | Tipos (`TYPES_BY_STYLE`) | Funções geradoras |
|---|---|---|---|
| **artdeco** | `src/generators/artdeco.js` | medallion, frame, divider, corner, pattern, ornament | `genADMedallion`, `genADFrame`, `genDivider('artdeco')`†, `genADCorner`, `genPattern('artdeco')`†, `genADOrn` — o seed escolhe variante de motivo, arranjo e acabamento em todos os tipos (DEC-018); `genADFrame` só varia com `vary = true`, que só o Art Deco passa; medalhão e padrão também sorteiam o ESQUELETO — contorno/escala e campo/escala da célula (piloto, DEC-020); desde v0.14.0 (DEC-027) canto, divisor, moldura e ornamento também sorteiam o esqueleto — arranjo, comprimento/linhas, caixa/parte, escala/proporção |
| **baroque** | `src/generators/baroque.js` | medallion, frame, divider, cartouche, swag, acanthus | `genBQMedallion`, `genBQFrame`, `genDivider('baroque')`†, `genBQCartouche`, `genBQSwag`, `genBQAcanthus` — o seed escolhe variante de motivo, arranjo e acabamento em todos os tipos (DEC-019); desde v0.15.0 (DEC-028) medalhão, moldura, divisor e cartela também sorteiam o esqueleto — proporção/escala, caixa/parte, comprimento/linhas; o acanthus não mudou |
| **geometric** | `src/generators/geometric.js` | mandala, frame, divider, tessellation, star, symbol | `genMandala`, `genGeoFrame`, `genDivider('geo')`†, `genPattern('geo')`†, `genGeoStar`, `genGeoSymbol` — o seed escolhe variante de motivo, arranjo e acabamento em todos os tipos (DEC-018); `genMandala` só varia com `vary = true`, que só o Geométrico passa; mandala e símbolo também sorteiam o ESQUELETO — contorno, escala, espaçamento/órbita (piloto, DEC-020); desde v0.14.0 (DEC-027) divisor, moldura (com o anel de `geoRingFrame`), estrela e tesselação também sorteiam o esqueleto — comprimento/linhas, caixa/parte, arranjo, campo/escala |
| **victorian** | `src/generators/victorian.js` | medallion, frame, divider, flourish, wreath, cartouche | `genVicMedallion`, `genVicFrame`, `genDivider('victorian')`†, `genBQAcanthus`‡ (reuso, `style = 'victorian'`), `genVicWreath`, `genBQCartouche`‡ (reuso, `style = 'victorian'`) — medalhão, moldura, divisor, flourish e cartela com escolhas semeadas; a coroa só variava o tamanho das folhas até a v0.14.0; desde v0.15.0 (DEC-028) medalhão, moldura, divisor, flourish (só o arranjo de hastes, no `style = 'victorian'`), cartela e coroa também sorteiam o esqueleto |
| **celtic** | `src/generators/celtic.js` | knot, border, medallion, cross, knotwork, spiral | `genCelticKnot`, `genCelticBorder`, `genCelticMedallion`, `genCelticCross`, `genCelticKnotwork`, `genCelticSpiral` — todos do próprio estilo e com esqueleto semeado desde v0.10.0 (DEC-021); até v0.9.0, border/medallion/knotwork/spiral emprestavam `genADFrame`, `genMandala`, o `genCelticKnot` e `genOrganicSpiral` |
| **islamic** | `src/generators/islamic.js` | star, girih, arabesque, border, medallion, pattern | `genIslamicStar`, `genPattern('girih')`†, `genArabesque`, `genIslamicBorder`, `genIslamicMedallion`, `genPattern('islamic')`† — com esqueleto semeado desde v0.10.0 (DEC-021); até v0.9.0, border emprestava `genADFrame` e medallion era o `genIslamicStar` com n=12 |
| **minimal** | `src/generators/minimal.js` | symbol, line, grid, circle, mark, glyph | `genMinimalSymbol`, `genMinLine`, `genMinGrid`, `genMinCircles`, `genMinimalSymbol(…, 'mark')` (repertório próprio pelo parâmetro `kind`), `genGlyph` — com esqueleto semeado desde v0.12.0 (DEC-023): contorno/arranjo/campo/comprimento/posição; `glyph` sem texto vira sinal assêmico de traços; até v0.11.0, `line` era o `genDivider('min')` e os 6 tipos não variavam com o seed |
| **organic** | `src/generators/organic.js` | leaf, spiral, branch, flower, mandala, wave, phyllotaxis, flow | `genOrganicLeaf`, `genOrganicSpiral`, `genOrganicBranch`, `genOrganicFlower`, `genOrganicMandala`, `genWave`, `genPhyllotaxis`, `genFlowField` (DEC-013) — com esqueleto semeado desde v0.13.0 (DEC-024): arranjo, hábito, composição, envelope e orientação por cima do ruído (`snoise`), que segue dando a textura; até v0.12.0, `mandala` era a `genMandala`‡ geométrica com n = 8 |
| **botanical** | `src/generators/botanical.js` | tree, koch, dragon | `genLSysTree` (L-System estocástico: o seed escolhe regras e perturba ângulo/comprimento), `genLSysKoch` (família de 5 curvas de Koch, escolhida pelo seed), `genLSysDragon` (família de 5 curvas dragão; Symmetry = cópias giradas) — motor `lsystemExpand`/`lsystemExpandStochastic`/`turtleToPath` (DEC-011, DEC-017) |

† = gerador genérico, vive em `src/generators/generic.js`, despachado por parâmetro `style`.
‡ = reuso de gerador definido em OUTRO arquivo de estilo — a chamada cruzada é feita pelo dispatcher em `generate.js`, não dentro do próprio arquivo do estilo. Isto é intencional: `generate.js` é o único módulo que importa de todos os `generators/*.js` ao mesmo tempo; cada arquivo de estilo importa só de `core/utils.js` e `core/state.js` (nunca de outro `generators/*.js`).

**Padrão de reuso:** vários estilos reaproveitam geradores de outros (Victorian reusa `genBQAcanthus`/`genBQCartouche`; até v0.9.0, Celtic/Islamic reusavam `genADFrame`/`genMandala`/`genOrganicSpiral`, DEC-021). Isso é intencional — reduz duplicação — mas significa que uma mudança em `genADFrame`, por exemplo, afeta visualmente todos os estilos que a chamam. Conferir todos os estilos que reusam antes de alterar um gerador compartilhado. Como o reuso é sempre wireado em `generate.js` (nunca dentro do arquivo do estilo em si), basta grepar `generate.js` por `genXxx` para ver todos os pontos de reuso de um gerador. **Desde a F5 (DEC-018), gerador compartilhado só varia com o seed quando o estilo dono pede:** `genADFrame` e `genMandala` recebem `vary` (padrão `false`) no fim da assinatura, e em `genDivider`/`genPattern` só os ramos do estilo do lote sorteiam — quem reusa continua recebendo o desenho de sempre, e o `npm run regress` não vaza para fora do lote. **Reuso dentro do mesmo lote (DEC-019):** `genBQAcanthus` e `genBQCartouche` recebem `style` (`'baroque'` · `'victorian'`) e cada estilo sorteia de um repertório próprio — até v0.7.0, `victorian/flourish` e `victorian/cartouche` eram cópias byte a byte de `baroque/acanthus` e `baroque/cartouche`.

**Geradores genéricos** (não amarrados a um estilo, despachados por parâmetro `style`, em `src/generators/generic.js`): `genDivider(x, cy, w, comp, sym, rnd, SO, FG, sw, style)`, `genPattern(x, y, w, h, comp, sym, rnd, SO, FG, sw, style)`.

**Só no modo Pixel Art** (pipeline paralelo, não usa `generateContent()`): `genPixelArt()` — `src/generators/generic.js`.

**Só na feature Text→Form**: `genTextShape()` (chamado por `doGen()` quando `type` é `glyph`/`symbol`/`mark` e há texto na textarea; fallback para `genMandala` quando o texto está vazio) e `genGlyph()` (gerador nativo do tipo `glyph` no estilo Minimal) — ambos em `src/generators/generic.js` e `src/generators/minimal.js` respectivamente.

---

## Armadilhas Conhecidas (o que NÃO fazer)

1. **Acessar `#main-svg` por referência cacheada após `doGen()`** — o `outerHTML` replacement invalida a referência; o elemento no DOM é um *novo* nó. → Sempre re-query com `document.querySelector('#svg-holder svg')` ou `document.getElementById('main-svg')` após qualquer geração.

2. **Chamar `fitToView()` antes do browser terminar o replace** — as dimensões retornadas por `getBoundingClientRect()` ainda são do SVG antigo. → Nunca chamar `fitToView()` fora do `setTimeout` pós-replace.

3. **Exportar PNG no modo Pixel Art** — `xPNG()` lê `#main-svg` (SVG); no modo pixel o canvas visível é o `#px-canvas` (Canvas 2D). Corrigido em FIX-002 com despacho explícito por `state.mode` dentro de `xPNG()` (`src/core/export.js`).

4. **Adicionar novo estilo sem registrar em `TYPES_BY_STYLE`** — `buildTypeChips()` consulta essa tabela (`src/core/state.js` + `src/core/ui.js`); estilo sem entrada fica sem chips de tipo e quebra silenciosamente. → Sempre adicionar entrada em `TYPES_BY_STYLE` junto com o novo gerador, e registrar a chamada no dispatcher de `generate.js`.

5. **Alterar `state.w`/`state.h` sem chamar `paintCanvasSize()`** — a proporção acesa e o tamanho do PNG ficam defasados. → Toda mudança de dimensão passa por `setRatio()` ou chama `paintCanvasSize()`. Lembre dos campos `#cw`/`#ch`: o `doGen()` lê o tamanho do `state`, não deles (DEC-030).

6. **Iterar sobre `generators[style]` esperando ordem** — é um objeto literal; a ordem das chaves não é garantida. → Nunca depender de ordem; use arrays se precisar de sequência.

7. **Usar `snoise()` em `genPixelArt()` sem chamar `snoiseSetSeed()` antes** — o pipeline de pixel art não passa por `generateContent()` (onde a chamada é automática), então herdaria a tabela de permutação da última geração SVG, não do seed atual do pixel art. → Se `genPixelArt()` vier a usar noise, chamar `snoiseSetSeed(state.seed)` explicitamente no início da função (em `src/generators/generic.js`).

8. **Adicionar um novo handler `onclick=""` no HTML sem expor a função em `window`** *(nova — desde a modularização de 2026-07-07)* — `src/main.js` bundla tudo num IIFE; diferente do `<script>` clássico original, declarações de função dentro do bundle **não** vazam para o escopo global automaticamente. Qualquer função nova referenciada via `onclick="minhaFuncao()"` no `src/index.html` (estático) ou dentro de um template string em `buildStyleGrid`/`buildTypeChips`/`buildPalettes`/`buildFontChips`/`buildVariations` precisa ser adicionada ao `Object.assign(window, {...})` em `src/main.js` — senão o clique não faz nada, **sem erro no console**, o que torna esse bug fácil de não notar. Lista atual exposta: `setMode, doGenRandom, selectStyle, selectType, selectPal, selectFont, setRatio, doGen, zoom, toggleBg, toggleGrid, toggleDraw, xSVG, xPNG, copySVG, applyVar, surprise, newSeed, undo, redo, toggleLock, setLang, toggleSection` — as escolhas discretas (`setMode`, `select*`, `setRatio`) entram embrulhadas por `live()` (DEC-015). Desde v0.16.0 o `npm run ui` acusa a função que faltar. Ver DEC-010.

9. **Injetar código num template com `String.replace(marcador, texto)`** *(FIX-004, 2026-11-15)* — com STRING no segundo argumento, o `replace` interpreta `$&`, `$'`, `` $` `` e `$$` dentro do texto inserido; o minificador pode gerar `$&&` (uma variável chamada `$`), e o JS sai quebrado sem erro no build. → Sempre substituir por FUNÇÃO (`html.replace(m, () => js)`) e conferir que o resultado contém o texto inteiro (`scripts/build.js` já faz as duas coisas). O `npm run regress` e o `npm run seeds` NÃO pegam isso: testam o `src/`, não o `dist/` — quem pega é a sonda de interface ou `grep -c "//__SCRIPT__" dist/vectorforge.html` = 0.

10. **Gerador ler `PALETTES[state.pal]`** *(DEC-031, 2026-12-22)* — quebra com paleta própria, em que `state.pal` é texto e não índice. → Sempre `palette()`. E código que desenha um retrato que não é o atual (miniatura, histórico, favorito) roda dentro de `withSnapshot(s, …)`: vários geradores leem canvas e cores do `state`.

11. **Regravar a linha de base do regress sem olhar `ART_REV`** *(DEC-031)* — link e favorito guardam parâmetros, então mudar um gerador muda o que eles mostram. → Se uma saída antiga mudou, suba `ART_REV` em `src/core/state.js` e atualize o par `REV` em `scripts/ui.mjs`; o `npm run ui` reprova até isso ser feito.

12. **Mexer na interface olhando só o computador** *(DEC-032)* — o celular usa o mesmo HTML. Seção nova sem `data-tab` some nele; mensagem que só vai para a barra do desenho não aparece (use `toast()`); e o navegador simula mouse depois do toque. → Confira também em 390×664 e 844×390. A condição da tela compacta mora em dois lugares, `main.css` e `COMPACT` em `compact.js`: mude os dois.

13. **Desenhar o canvas inteiro sem passar por `drawFull()`** *(DEC-033)* — `generateContent()` dá o desenho cru, sem traço nem cópias; `drawArt()` aplica o traço, sem as cópias do «Repetir». → Desenho principal, miniatura e medição do que está na tela usam `drawFull()`; ornamento feito à mão usa `drawArt()`, de propósito. Mudou `repeat.js` ou `stroke.js`? Vale a Armadilha 11.

14. **Trocar a cor do fundo só no retângulo** *(DEC-034, FIX-010)* — o miolo do traço duplo (classe `gap`) também é da cor do fundo, e a miniatura guardada em texto é outra cópia. → Use `repaintBg()`; não redesenhe, porque isso apaga os ornamentos feitos à mão.

---

## 📁 Arquivos Críticos (não mexer sem contexto)
> Conhecimento **estável** — movido do STATUS em 2026-11-11 (formato do kit v1.135.0).

- **`src/` (30 módulos ES)** — o código-fonte real. Antes de editar: ler CONTEXT.md (seção "Como o pipeline funciona" + "Inventário de Geradores" + Armadilha 8) + DEC-001 a DEC-011 no DECISIONS.md. Depois de editar, **sempre rodar `npm run build`** antes de testar.
- **`dist/vectorforge.html`** — o arquivo que o usuário efetivamente abre (e que o GitHub Pages serve). Versionado no Git — ver DEC-010. Nunca editar à mão.
- **`index.html`** (raiz) — redirect para `dist/vectorforge.html`, existe só por causa do GitHub Pages. Não confundir com `src/index.html` (o template do build).
- **`scripts/build.js`** — lógica de bundling + inlining. Mudar com cuidado.
- **`meta/CEREBRO.md`, `INSTRUCOES-PROJETO.md`, `CLAUDE.md` e `.claude/`** — comportamento do assistente e permissões do Code. CEREBRO/Instruções mudam pelo chat (troca exata; o painel do Projeto recebe a cópia das Instruções); `.claude/settings.json` nunca pelo próprio Code (ver CEREBRO).

---

## Contexto de Produto

- **Usuário-alvo:** designers gráficos, illustradores e criadores de conteúdo que precisam de ornamentos, frames e símbolos vetoriais customizáveis sem depender de assets pagos ou ferramentas pesadas.
- **Dor que resolve:** gerar decorações procedurais de qualidade (Art Deco, Baroque, Victorian, etc.) normalmente exige Illustrator com scripts ou comprar packs; o VectorForge faz isso no browser em segundos.
- **O que é sucesso:** usuário aperta Surprise (ou Espaço) até algo chamar atenção, trava o que gostou, refina nos sliders e nas variações «Like this», exporta SVG e usa direto no Figma/Canva/Inkscape sem retoques manuais.
- **O que o projeto deliberadamente NÃO é:** editor vetorial (não substitui Inkscape/Illustrator), gerador de imagens rasterizadas por IA, ferramenta colaborativa, SaaS com conta/login.
