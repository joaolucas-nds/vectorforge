# IDEAS.md — Brainstorm e Visão

> **Segundo cérebro** do projeto. Captura TUDO que for mencionado, mesmo solto ou no meio de outro assunto.
> Nunca perde: ideia implementada vai para «Concluídas»; ideia recusada vai para «Descartadas» com o motivo.
> Separar por autor (você × assistente) ajuda a lembrar de onde veio cada coisa.

---

## 💡 Ideias Ativas — Usuário

### 2026-06 — Geração a partir de ruído
Começar a arte a partir de um ruído base (Perlin, simplex ou similar) em vez de formas geométricas puras. Permitiria estilos mais orgânicos e imprevisíveis como ponto de partida. Mencionado como possibilidade na concepção inicial. **Parcialmente concluída em v0.2.0** (Simplex Noise integrado em Leaf e Wave, e como perturbação no Phyllotaxis) — o modo "geração starting from noise" como estilo inteiro fica para F3/F4.

### 2026-06 — Geração guiada por sequência de Fibonacci / proporção áurea
Usar phi (φ ≈ 1.618) para determinar espaçamentos, raios e proporções internas. Ideia original do usuário. **Parcialmente concluída em v0.2.0** com `genPhyllotaxis` (ângulo áureo como princípio organizador). Proporção áurea como parâmetro explícito em outros geradores (raios, camadas) fica para F3/F4.

### 2026-06 — Export para formatos de ferramentas (AI, EPS, PDF)
Usuário mencionou CorelDraw, Affinity, Figma, Canva como destinos. SVG já é importável em todos; mas `.ai` (Illustrator) e `.eps` abririam mais portas. Requer lib server-side ou WASM; fora do escopo do arquivo único por enquanto.

### 2026-06 — Compatibilidade direta com Canva / Figma via plugin
Em vez de exportar arquivo, ter um plugin nativo que puxa o SVG gerado diretamente para o frame. Elevaria muito o valor de produto mas exigiria APIs de terceiros e processo de aprovação.

### 2026-11 — Mais variedade, aleatório para tudo e uma UI mais prática
Pedido de 2026-11-12: mais opções e variações; «apertar um botão e gerar um diferente do último»; configuração aleatória para tudo; mais possibilidades dentro de um mesmo tipo; UX/UI mais intuitiva, prática, profissional e completa, com pesquisa. Desdobrado em três fases na análise `meta/analises/261112-ANALISE-exploracao-e-ux.md`: **A** (ciclo de exploração) — entregue em v0.5.0, DEC-015; **B** (redesenho da UI: layout, seções recolhíveis, rótulos completos, seed digitável, estado na URL, favoritos, paleta aleatória harmônica) e **C** (modificadores universais de traço/camadas/espelho/deformação e sub-estilos por tipo) — aguardam decisão. **Atualização 2026-11-15:** decisões do dono em DEC-016 (PT com seletor EN; mockup antes de código; ROADMAP renumerado). A Fase B virou a F4/B — mockup em https://claude.ai/artifact/RVCGHQTZPrHk39ntQ7627f. A Fase C virou a **F5 — Variedade procedural**, com prioridade subida: o dono notou que «a árvore é sempre a mesma silhueta», e a medição mostrou o seed sem efeito em 46 de 53 tipos.
Complemento de 2026-11-17, depois do lote 3 da F5: «ainda sinto que faltou mais variedade» [relatado pelo dono]. Medido: o seed muda o detalhe, não a silhueta, fora do Botânico — ver `meta/analises/261117-ANALISE-variedade-silhueta.md` (status: em discussão).

---

## 🤖 Ideias Ativas — Assistente

### 2026-12-26 — Duplo com vão de verdade
Hoje o vão do traço duplo é uma linha na cor do fundo (DEC-034): sobre outro fundo, noutro programa, ele aparece. Duas linhas paralelas calculadas dariam vão transparente, mas pedem deslocar curvas e resolver cantos e laços. Gatilho: o dono usar o SVG do duplo sobre fundo que não é o do desenho.

### 2026-12-26 — Mais arranjos no «Repetir»
Fora do lote 1 de propósito: espelho em quatro quadrantes (reflexo nos dois eixos) e grade com cópias alternadas, refletidas ou giradas. Cabem em `layout()` de `src/core/repeat.js` como formas novas; o link aceita por `REP_FORMAT`. Gatilho: o dono pedir mais arranjos, ou a frente B (padrão sem emenda), que usa a mesma geometria.

### 2026-06-23 — Undo stack para o modo Draw
Cada `convertDrawToOrnament()` adiciona um `<g>` ao SVG. Manter um array de referências a esses `<g>` permitiria Ctrl+Z para remover o último ornamento adicionado. Baixa complexidade (push/pop de referências DOM), alto valor UX.

### 2026-06-23 — Modo "Combinar estilos" (style blending)
Misturar dois geradores: ex. 70% Art Deco + 30% Celtic. Implementável como interpolação de parâmetros ou como chamada de dois geradores com composição de `<g>`. Complexidade média; resultado potencialmente muito interessante.

### 2026-06-23 — Gerador de padrão de repetição (pattern fill / seamless tile)
Gerar um tile SVG com `<pattern>` e `patternUnits="userSpaceOnUse"` que pode ser aplicado como preenchimento. Especialmente útil para tessellations e Islamic girih. O SVG `<pattern>` é suportado por todas as ferramentas destino.

### 2026-06-23 — Modo "Animado" (SVG com CSS animation)
Adicionar `<style>` com keyframes ao SVG exportado para criar ornamentos com rotação lenta, pulso ou fade. Útil para motion design e web. Requer flag "include animation" no export para não quebrar uso estático.

### 2026-06-23 — Parâmetro de escala por região (hotspot gravity)
Definir um ponto de "peso" no canvas onde a complexidade se concentra (clique para definir hotspot). Os geradores usariam a distância ao hotspot para variar density/size localmente. Ideia mais avançada; exigiria refatoração nos geradores.

### 2026-06-30 — Verificar seed de noise em genPixelArt (débito técnico F3)
`genPixelArt()` é pipeline paralelo que não passa por `generateContent()`. Se futuramente um gerador de pixel art baseado em `snoise` for adicionado, precisa chamar `snoiseSetSeed()` explicitamente; do contrário, usará tabela residual da última geração SVG. Baixo risco agora (pixel art atual não usa noise), alto risco se expandido.

### 2026-12-22 — Fazer a Simetria agir nos 32 tipos em que ela não muda nada
Medido em v0.15.0 (200 seeds por tipo, 7 valores): em 32 dos 53 tipos o slider Simetria devolve o mesmo SVG byte a byte; Complexidade não age em 4 e Preenchimento em 6 (lista em `specs/261222-interface-nova.md`). A F4/B só avisa e desabilita. Dar função ao controle — cópias giradas, espelho, número de eixos — é trabalho de gerador, por lote de estilo, e conversa com os «Modificadores universais» da F5: um modificador de simetria aplicado por fora resolveria muitos de uma vez.
**Medido em 2026-12-25** (v0.19.0, 60 seeds, Complexidade 55 e 100, canvas 400) [medido por instrumento]: dos 32, 18 são centrados (dá para girar ou espelhar cópias) e 14 ocupam a página (moldura, divisor, borda, padrão, grade, onda — pedem outra função). Com 4 cópias, 5 dos 32 passariam do teto de 120 KB no pior caso: `organic/branch`, `artdeco/ornament`, `islamic/pattern`, `islamic/girih` e `minimal/grid`. Proposta como próxima frente.
**Corrigido no mesmo dia** pelo protótipo da análise `261225-ANALISE-modificadores.md`: girar ou espelhar não resolve os centrados. O espelho muda a silhueta em só 8 dos 32, e o giro de 4 cópias em 25; anel e grade, nos 32. Dar função própria à Simetria em cada gerador (opção 3 da análise) segue como ideia.

### 2026-11-15 — Unificar o loader de `regress.mjs` e `seeds.mjs`
Os dois instrumentos têm o mesmo bundle temporário com esbuild + stub de `document` (≈20 linhas duplicadas, decisão consciente do lote 1 da F5 para não mexer no regress junto). Extrair para `scripts/load-generators.mjs` quando um terceiro instrumento aparecer ou quando o stub precisar mudar.

### 2026-11-15 — `.gitattributes` fixando LF
Ver o item do backlog do STATUS: `* text=auto eol=lf` acaba com o aviso de CRLF em toda WO e com a dúvida «o arquivo está em LF ou CRLF?» nos relatórios.

### 2026-11-21 — Primeiro número do `mkRand` correlacionado com seeds baixos
Na folha de contato do lote 5b, os seeds 1, 2, 3 e 6 deram a MESMA primeira escolha do `pickOne` em vários tipos (`flower` tulipa, `leaf` ramo, `spiral` voluta dupla). O R sorteia entre 1 e 999 e a anti-repetição filtra, então o usuário quase não vê; mas folha de contato com seeds 1–10 engana e o padrão do seed inicial (42) fica sujeito a isso. Remédio barato: descartar 1–2 números do PRNG no `mkRand` — muda TODAS as saídas (regress inteiro), então só junto com uma mudança que já regrave tudo. Gatilho: o dono notar que seeds vizinhos se parecem, ou um lote que regrave a linha de base inteira.

### 2026-11-19 — Régua de «mesma cara» que veja o motivo
A silhueta 16×16 junta motivos diferentes no mesmo contorno (concordou com o olho em 7/16 pares; análise 261119, §5, folha `../261119-1720-CALIBRA-caras.png`). Malha fina, folga de uma célula e estrutura de elementos não passaram de 10/16. Candidatos: descritor de forma por anéis/setores (histograma radial da tinta), comparação depois de alinhar giro e escala, ou uma folha maior marcada pelo dono para escolher o limiar. Gatilho: o roteiro da anti-repetição mostrar repetição que os números não contam, ou `caras` ser cogitada como meta.

### 2026-11-19 — «Like this» sem miniaturas iguais
As 3 variações «Like this» trocam o seed e mexem ±20 em Complexity/Symmetry, sem olhar se saíram iguais entre si ou à atual. Aplicar o `pickNovel` às variações (determinístico pelo estado, para as miniaturas não mudarem a cada redesenho) daria 4 miniaturas sem duas iguais. Fora da v0.11.0 de propósito: «parecido com este» é o objetivo ali (DEC-022). Gatilho: o dono reclamar de miniaturas repetidas, ou a F4/B redesenhar o painel.

### 2026-11-18 — Repetição em 10 cliques: anti-repetição no sorteio + mais «caras» por tipo
Pergunta do dono depois do lote 4 [relatado pelo dono, 2026-11-18]: «não é possível aumentar as possibilidades de geração? em 10 cliques eu vi a mesma coisa umas 2-3 vezes». Medido pela sonda `../261117-sonda-silhueta/looks.mjs` (relatório `261118-1510-CARAS-v0.10.0.txt`): 200 seeds por tipo agrupadas por silhueta (IoU ≥ 0,8 na malha 16×16) — a maioria dos tipos tem 1–17 caras e a mais comum cobre 20–65% das seeds; a chance de rever uma cara em 10 cliques é ~100% em 51 dos 53 tipos (`botanical/tree`: 200 caras, 20%; `botanical/dragon` 75%). Não é o PRNG: é o espaço de saída — escolhas discretas de 3–7 opções, com a silhueta decidida por um ou dois eixos. Pelo «problema do aniversário», ficar abaixo de 50% de repetição em 10 cliques pede ~65 caras igualmente prováveis por tipo. Caminhos: (a) **anti-repetição no sorteio** — R/Surprise geram alguns candidatos e mostram o de silhueta mais distante das últimas exibidas (amostragem do «melhor candidato», de Mitchell; mesma família da busca por novidade); vale para os 53 tipos de uma vez; (b) **valores contínuos** no esqueleto (escala, proporção, giro) em vez de 3 valores fixos; (c) **composição recursiva** (cada anel/camada sorteia o próprio motivo e contorno, como as regras do L-System na árvore); (d) **equilibrar as probabilidades** para nenhuma cara dominar; (e) nova coluna `caras` no `npm run seeds` para medir. Decisão do dono.
**Andamento (2026-11-19):** (a) e (e) entregues em v0.11.0 (DEC-022, análise 261119) — com a tupla de escolhas do `pickOne` somada à silhueta, porque a silhueta sozinha não vê o motivo. Medido: o sorteio chega a 0,2 do piso teórico de repetição; o que sobra é falta de caras, então (b), (c) e (d) seguem valendo para os lotes.
**Andamento (2026-12-02):** (b) entregue — esqueleto semeado em todos os tipos que estavam abaixo de 25% (lotes A, B1 e B2: DEC-023, DEC-024, DEC-027, DEC-028). Medido em `edcc832` [medido por instrumento, `npm run seeds`]: `silhueta>=25%` 53/53; caras em 200 seeds — nenhum tipo com 1 cara (eram 19 em v0.11.0, análise 261119), 17 tipos com 2–9 e 36 com 10 ou mais. Os de menos caras: celtic/border, islamic/border e islamic/medallion (4), islamic/star (5), artdeco/divider, celtic/knotwork e victorian/divider (6). **Não medido:** se o dono ainda vê repetição em 10 cliques — a próxima pergunta, se a queixa voltar.
**Desfecho (2026-12-22):** roteiro de 5 rodadas de 10 sorteios ok [relatado pelo dono, 2026-12-22]; queixa encerrada. Os caminhos (c) e (d) ficam como ideia, sem urgência.

### 2026-11-17 — Padrão Art Deco pesado em canvas grande
Com a escala da célula semeada (0,8×), o pior caso do `artdeco/pattern` em canvas 1200 vai de 362 a 561 KB (75 KB em 400, dentro do teto). Se export grande virar queixa: limitar a escala mínima pela área do canvas, ou desenhar o motivo uma vez num `<pattern>` SVG (ver «Tile seamless» na F7). Desde v0.10.0, `islamic/pattern` e `islamic/girih` também (~600 KB em 1200, antes 316; 82 e 74 KB em 400).

### 2026-11-17 — Enquadrar o acanto e o flourish como o Botânico
`baroque/acanthus` e `victorian/flourish` ocupam ~1/3 da altura do canvas desde a v0.1.0 (folhas de `sz * 0.2`; o caule vai de `cy − 0,48·sz` a `cy + 0,48·sz`, mas as folhas ficam estreitas). O Botânico resolveu isso com `fitToBox` (`FIT = 1.8`, DEC-017). Medir a caixa do desenho e escalar — muda a saída dos dois tipos, então vai num lote que já os toque.

### 2026-11-16 — Padrão Art Deco com mais caras
`artdeco/pattern` tem só 8 combinações (4 motivos × 2 malhas; `formas` = 4). Candidatos baratos: acento em xadrez (célula sim, célula não preenchida), malha girada 45°, motivo alternando por linha. Roteiro do lote 2, item 4: ok [relatado pelo dono, 2026-11-17] — 8 bastam por ora. Reabrir se o dono pedir mais caras ou quando o lote de modificadores universais (F5) chegar.

### 2026-06-30 — Voronoi/Worley (F3 ou F4)
Diagrama de Voronoi para tesselações islâmicas variáveis e padrão celular orgânico. Implementável com Fortune's algorithm em ~100 linhas ou via `d3-delaunay` (2KB). Worley noise (distância ao ponto Voronoi mais próximo) para texturas de pedra/osso.

### 2026-06-23 — Adicionar JSDoc a todas as funções geradoras
As funções `genADMedallion`, `genBQFrame`, etc. ainda sem docstrings completas. Convenção do projeto exige docstring em toda função pública. Baixo esforço (tarefa direta para o Claude Code); melhora manutenibilidade. (Parcialmente feito em v0.2.0 — novos geradores já têm JSDoc; os antigos ficam pendentes.)

---

## 🛌 Adiadas
> Decisão consciente de não fazer agora. Cada item com **o gatilho que a traz de volta**.
- **Reaction-Diffusion (F4 ou além)** — adiada porque grids de simulação 200×200 com 500 timesteps em JS puro têm perf questionável sem WebGL/Web Worker — **volta quando** Flow Fields e Voronoi estiverem entregues e estáveis. *(Movida de «Descartadas», onde estava marcada «adiada, não descartada», em 2026-11-11.)*

---

## ✅ Concluídas

- **Preset gallery** (ideia de 2026-06-23) — virou os favoritos, com exportar e importar `.json`, em v0.18.0, DEC-031. Guarda o link do desenho em vez do `state` em JSON.
- **Sonda de interface (jsdom) promovida a instrumento** (ideia de 2026-11-15) — `scripts/ui.mjs` + `npm run ui`, v0.16.0, DEC-029. A sonda foi a única rede que pegou o FIX-004; custo real: cerca de 40 pacotes de desenvolvimento.
- **Gerador procedural completo com 8 estilos** — implementado em v0.1.0.
- **Text → Form (glyph com tipografia)** — implementado em v0.1.0 com 5 famílias de fonte.
- **Modo Pixel Art** — implementado em v0.1.0 com simetria radial e paleta.
- **Modo Draw freehand** — implementado em v0.1.0 com conversão bounding-box → ornamento.
- **4 variações automáticas por seed** — implementado em v0.1.0.
- **Export SVG + PNG @2x + Copy SVG** — implementado em v0.1.0.
- **PRNG seeded para reproducibilidade** — implementado em v0.1.0 (DEC-003).
- **FIX-001: Regenerate sorteia seed** — implementado em v0.2.0 (FIX-001).
- **FIX-002: Export PNG pixel art corrigido** — implementado em v0.2.0 (FIX-002).
- **Simplex Noise 2D (snoise)** — implementado em v0.2.0 (DEC-006).
- **genPhyllotaxis (ângulo áureo)** — implementado em v0.2.0.
- **genOrganicLeaf com noise orgânico** — implementado em v0.2.0.
- **genWave com noise orgânico** — implementado em v0.2.0.
- **Build step com esbuild (F3)** — implementado em 2026-07-07 (DEC-010): `vectorforge.html` dividido em 16 módulos ES sob `src/`, `npm run build` gera `dist/vectorforge.html`. Zero mudança de comportamento, verificada byte-a-byte.
- **Motor L-System + estilo Botanical (F3)** — implementado em 2026-07-24 (DEC-011): `lsystemExpand`/`turtleToPath` + 3 presets (tree/koch/dragon) em `src/generators/botanical.js`. Zero regressão nos 8 estilos anteriores, verificada byte-a-byte.
- **Flow Fields (F3)** — implementada em v0.4.0 (DEC-013): tipo `flow` no Organic, `genFlowField`. Ideia original (2026-06-30) previa ~120 linhas e 500 partículas × 200 passos; a versão entregue usa 30–120 partículas × 40–120 passos num disco, porque o tamanho do SVG (não o tempo) era o gargalo.
- **Comparação antes/depois como prática padrão → instrumento `npm run regress`** — ideias de 2026-07-07 (generalizar a comparação headless) e 2026-11-11 (promover a sonda) implementadas juntas em 2026-11-12 (DEC-014): `scripts/regress.mjs` + linha de base versionada, sai 1 quando uma saída antiga muda.
- **Um `pickOne` só** (2026-11-16) — implementado em v0.11.0 (DEC-022): o Botânico usa o `pickOne` de `core/utils.js`, que a anti-repetição enxerga. Sem efeito na saída (regress 0).

---

## 🚫 Descartadas

- **Usar IA (API Anthropic) para gerar os ornamentos** — descartada porque latência + custo quebrariam a proposta de zero-dependência e uso offline. O procedural puro é mais rápido e determinístico.
- **Usar Inkscape/server-side para conversão** — descartada; SVG direto do browser é suficiente para todas as ferramentas destino.
- **Python como backend gerador** — descartada (análise sessão 2026-06-30): quebraria a proposta de `file://` / zero setup. JS vanilla cobre tudo que Python oferece matematicamente para este caso (Simplex, L-systems, Voronoi), sem a latência de rede e sem exigir servidor.

---

## 📮 Feedback para o Kit

### 2026-12-26 — «WO aplicada» se confere no disco antes de seguir
Em 2026-12-23 o dono colou a frase pronta do fecho («WO 0026 aplicada, roteiro ok, siga para o lote 4») sem que a WO tivesse rodado: HEAD antigo, árvore suja, GitHub na versão anterior. A frase copiável, que o kit manda entregar, afirma um fato que só o executor produz. O que salvou foi o ritual (`git log`, `git status` e a pasta-pai antes de responder): gravar o lote seguinte por cima teria misturado os dois e travado a WO. Sugestão: o CEREBRO dizer que, com «WO aplicada» no pedido e HEAD parado, o assistente PARA, mostra a divergência e não registra o roteiro como feito.

### 2026-11-19 — Instrumento que não vê o que o dono vê vira meta errada
Caso deste projeto (DEC-020): o `npm run seeds` contava «formas» (estrutura de elementos), os lotes 2 e 3 da F5 subiram o placar trocando detalhe dentro do mesmo contorno, os roteiros passaram — e o dono continuou dizendo «falta variedade». Só uma segunda régua, a silhueta, mostrou o problema; e depois uma terceira, as «caras», mostrou que mesmo com silhueta variando o dono revê a mesma cara em 10 cliques. Regra candidata para o kit: **antes de um instrumento virar meta de um lote, confira que a métrica dele reproduz a queixa do dono** (o tipo que ele reclama tem de aparecer mal na régua); placar que sobe enquanto a queixa continua é sinal de régua errada, não de dono exigente. Complementa a regra «existência não é aptidão» do kit: aqui era «estrutura não é aparência».

### 2026-11-15 — `/wrap` faz o «Última conversa» do STATUS crescer sem limite
A skill `wrap` manda acrescentar (append) uma entrada em «Última conversa» a cada fecho, e nada no ciclo a enxuga: em 5 dias o STATUS acumulou 6 entradas, contra a regra «STATUS é só o agora». Enxugado à mão pela WO 0006. Sugestão para o kit: a skill dizer «mantenha só as N mais recentes; o histórico está no log do dia», ou o template do STATUS trazer o teto. **Atualização 2026-11-30:** o kit v1.170.0 tornou o `/wrap` rolante («o que se resolveu sai, o agora entra»).

### 2026-06-23 — Sessão inaugural de projeto novo sem histórico
Nesta primeira sessão, todos os templates do kit estavam vazios. O assistente precisou inferir a realidade do projeto inteiramente a partir do `vectorforge.html` e da conversa. Sugestão para o Kit: adicionar instrução explícita sobre como proceder quando o projeto é recém-criado e não há CONTEXT/STATUS preenchidos — o assistente deve fazer a leitura do código-fonte antes de gerar a documentação.

### 2026-06-30 — Modelo híbrido ASU/arquivo completo para docs (DEC-007)
O Kit prescreve o mesmo mecanismo de entrega (bloco YAML inline) para código e docs. Na prática, documentação rolante (STATUS, CHANGELOG, IDEAS) não mapeia bem para patch cirúrgico: edições são holísticas, o ganho de token em arquivos de 4–8KB não compensa perder a garantia de integridade. Sugestão para o Kit: adicionar diretriz sobre quando preferir arquivo completo vs. ASU — código grande (>20KB) → ASU; docs → arquivo completo por padrão, ASU só para seções isoladas e estáveis (ex.: nova DEC-N no DECISIONS.md com heading único).

### 2026-06-30 — Entrega de instrução ASU como arquivo para download (DEC-008)
O padrão atual prescreve bloco YAML inline. Copiar/colar blocos com caracteres Unicode (setas, box-drawing dashes) em âncoras de patch tem risco real de divergência de encoding (confirmado em sessão 2026-06-30: `↻` em pattern falhou). Sugestão para o Kit: mudar o padrão para entrega como arquivo `.yaml` datado/numerado (`AAAA-MM-DD-asuNNNN.yaml`) — elimina step manual de copiar/colar, resolve por construção o problema de "rodar mesma instrução duas vezes por engano", e resolve o risco de encoding.

### 2026-07-03 — Convergência confirmada: Kit validou DEC-007/DEC-008 de forma independente
A atualização do Kit trazida pelo usuário nesta data (`instrucoes-dev__template-update.txt`) formalizou, sem que tivéssemos avisado ninguém do time do Kit, exatamente os dois pontos que tínhamos especulado como "candidatos a reavaliar no futuro" em DEC-007: (a) ASU pode tocar docs de heading estável (DECISIONS/CONTEXT), não só código; (b) entrega de instrução ASU sempre como arquivo para download é o novo padrão, não só bloco inline. Isso não gerou um feedback novo para o Kit — é uma confirmação de que o Kit chegou à mesma conclusão pelo próprio caminho. Registrado aqui só para fechar o loop e não reabrir a discussão. Ver DEC-009 em DECISIONS.md para a integração formal deste projeto.

### 2026-07-24 — Convenção de nome de instrução ASU mudou: `AAAA-MM-DD-asuNNNN.yaml` → `AAMMDD-asuNNNN.yaml`
O usuário trouxe, como adendo direto nas instruções (não como atualização formal de arquivo do Kit), uma convenção de nome mais compacta para a instrução ASU — ano com 2 dígitos, sem hífens entre ano/mês/dia (`260724-asu0001.yaml` em vez de `2026-07-24-asu0001.yaml`). Isso substitui o formato específico fixado em DEC-008 (o *princípio* de DEC-008 — sempre entregar como arquivo para download — continua valendo; só o *formato do nome* mudou). Aplicado a partir desta sessão. Não abri uma DEC nova para isso por ser um detalhe de nomenclatura, não uma decisão de arquitetura — mas fica registrado aqui para não reabrir dúvida se `AAAA-MM-DD` reaparecer em alguma instrução antiga como referência.

### 2026-11-11 — Merge v1.135.0 num projeto ~40 versões atrás, com troca ASU→Code
Três observações do merge: (1) o manifesto listava 4 linhas revogadas, mas a varredura pelo fato achou 51 linhas afetadas, quase todas o par «sessão/turno» espalhado em CEREBRO, Instruções, STATUS, CONTEXT, LOG-TEMPLATE e GLOSSARY — o «número é piso» do manifesto se confirmou; (2) a skill `wrap` do pacote cita `INSTRUCOES-DO-PROJETO.md` por nome fixo — projeto com outro nome precisa especializar a skill (feito aqui); seria mais robusto a skill dizer «o arquivo de Instruções do projeto (ver CLAUDE.md)»; (3) migrar de modo deixou artefatos do modo antigo fora do repo (backups do aplicador ASU na pasta-pai) que nenhum template cobre — vale o manifesto lembrar de procurar sobras de ferramenta FORA do repo também. Desvios registrados em DEC-012: nomes `INSTRUCOES-PROJETO.md` e `HISTORICO.md` mantidos; `.flatdropignore` dispensado.

### 2026-11-25 — Merge v1.162.1: três defeitos do próprio pacote
(1) O `CLAUDE.md` do pacote manda fechar o vermelho com «menu numerado»; as skills `apply-wo` e `wrap` do MESMO pacote mandam o cartão `AskUserQuestion` e chamam o menu numerado de reserva — o Code lê os dois. Aqui o `CLAUDE.md` foi alinhado às skills (DEC-025). (2) As skills `apply-wo` e `wrap` do pacote ainda usam «sessão» onde a revogação v1.106.0 manda «conversa» («o bloco da sessão anterior», «o que a próxima sessão lê»): o manifesto revoga um par de palavras que o texto do próprio kit mantém. (3) O pacote saiu com o perfil em branco (nome e sistema operacional): sem o SO, o CEREBRO gerado perde a seção «Ambiente» e as Instruções a linha do Windows, sem nenhum aviso no arquivo gerado. O manifesto manda perguntar, e o dono escolheu transplantar; o gerador poderia recusar gerar sem o campo, ou carimbar «SO não informado» no próprio CEREBRO. **Atualização 2026-11-30:** (1) corrigido no kit v1.170.0 — o `CLAUDE.md` do pacote passa ao `AskUserQuestion`; (2) em parte — as duas frases citadas passaram a «conversa», mas a `wrap` ainda diz «uma sessão futura vai ler» (achado do relatório da WO 0021; levado ao KCM na carta 03, 2026-12-01); (3) também: o pacote v1.169.0/v1.170.0 veio com o nome e o terminal preenchidos, e o manifesto passou a mandar transplantar campo vazio sem pergunta.

### 2026-12-02 — Três merges seguidos pelo `_DELTA.md` e o primeiro ciclo do método C
(1) A fusão de três vias (`git merge-file vivo base novo`, com o pacote ANTERIOR arquivado como base) aplicou os deltas v1.162.1→v1.170.0 (115 linhas, 6 conflitos, todos de coisa deste projeto) e v1.170.0→v1.172.0 (21 linhas, 0 conflitos) sem trecho à mão — motivo a mais para arquivar o pacote em vez de apagar. (2) O delta compara pacote com pacote: a seção «Ambiente», que o pacote novo trouxe e o vivo já tinha por transplante, entrou duplicada — no corpo e na linha do índice de seções; a conferência dos títulos `##` pega o corpo, não o índice. (3) No método C, número de WO escrito de memória errou (a WO 0022 dizia 31 linhas para uma spec de 23; corrigido antes de aplicar) — o gerador da WO passou a derivar a contagem. (4) Na forma «conferência», o Code relata como desvio não ter feito o ritual de leitura do `CLAUDE.md`; parece o certo para quem só confere. (1), (2) e (4) foram ao KCM na carta 03; o (3) é deste projeto e não foi enviado.

### 2026-12-22 — Pacote mais velho com data mais nova
Chegou à pasta-pai um pacote v1.173.0 com data de 2026-12-22, perfil em branco e sem `_DELTA.md`, quando a v1.173.1 já estava na pasta-pai desde 2026-12-17 com a carta 06. O nome da pasta ordena pela data de geração, então o pacote substituído parecia o mais novo; só a regra «se a carta anunciou outra versão, PARE» pegou. Sugestão para o kit: o gerador avisar quando a versão dele não é a última publicada, e o prompt mandar comparar a versão com a dos outros pacotes da pasta-pai, não só com a carta.

---

## 📮 Feedback para o ASU *(encerrado em 2026-11-11 — ASU descontinuado, DEC-012; mantido como histórico)*

*(Canal separado do Kit — sugestões para o desenvolvedor da ferramenta, não para o Kit de Contexto.)*

### 2026-06-30 — Fuzzy-match de "já aplicado" na mensagem de erro
Quando um `replace_line_pattern` falha com "casou 0 vez(es)", a ferramenta poderia tentar um fuzzy-match: se o `new_content` da instrução está presente no arquivo mas o `pattern` não está, provavelmente a modificação já foi aplicada. Sugestão: detectar esse caso e apresentar "Aviso: pattern não encontrado, mas o new_content esperado já existe na linha X — esta modificação pode já ter sido aplicada" em vez de "Falha" vermelha, que induz a re-executar desnecessariamente.

### 2026-06-30 — Ledger de instruções aplicadas
Um arquivo `.asu-applied.json` na raiz do projeto (ou hash do conteúdo de cada `new_content` já presente no arquivo alvo) permitiria distinguir "pattern não existe porque nunca existiu" de "pattern não existe porque já foi substituído com sucesso". O segundo caso deveria ser aviso informativo, não falha que aborta o resto da instrução.

### 2026-06-30 — Aviso sobre caracteres não-ASCII em âncoras
O guia já é rigoroso sobre indentação exata; vale adicionar nota explícita recomendando evitar caracteres Unicode não-ASCII (setas, box-drawing) como literais em `pattern`/`before`/`after`. Sugestão prática: preferir `.*` para saltar sobre eles e ancorar em texto ASCII estável ao redor — é uma prática que evita um round-trip de debug independente da causa (corrupção de encoding, diferença de plataforma, copy/paste). O guia poderia incluir este caso como exemplo na tabela de "O que NÃO fazer".

### 2026-07-24 — Confirmação prática: acentuação em português também quebra âncora, não só símbolos
Ao gerar a instrução para DEC-011, escrevi uma âncora com "correc" (sem cedilha) esperando que ela fosse prefixo de "correções" — mas "correções" é c-o-r-r-e-**ç**-õ-e-s: o "ç" vem logo depois do "e", não existe um "c" puro ali. A âncora falhou silenciosamente na validação local (0 matches) até eu inspecionar caractere a caractere. Isso é uma instância nova do padrão já registrado em 2026-06-30 (âncoras não-ASCII), mas mostra que o risco não é só de símbolos "exóticos" (setas, box-drawing) — palavras comuns em PT-BR com acento/cedilha têm o mesmo problema, e são muito mais fáceis de "achar que é ASCII" porque visualmente parecem uma palavra normal. Reforça a sugestão: para qualquer projeto com docs em PT-BR, vale o ASU (ou o gerador da instrução) sinalizar quando uma âncora contém um caractere fora do intervalo ASCII básico, independente de "parecer" um símbolo especial ou uma letra acentuada comum.

---

> **Fim do IDEAS.** Acréscimo entra sob o título da seção certa, nunca aqui embaixo: o fim do arquivo é a seção de feedback (aqui, o histórico encerrado do ASU), e o que cai nela se perde do lugar dele.
