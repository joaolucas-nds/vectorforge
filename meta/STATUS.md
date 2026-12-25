# STATUS.md — Estado Atual

> Arquivo **rolante**: descreve só o AGORA. O assistente lê no início para saber onde retomar.
> Item resolvido SAI daqui — vai para o CHANGELOG (se foi entrega) e/ou para o log do dia.
> Médio e longo prazo NÃO ficam aqui — ficam no ROADMAP.

---

## Versão Atual
**[0.19.0]** — F4/B, lote 4: celular — desenho em cima, abas embaixo, alvos de 44 px e risco com o dedo — DEC-032, FIX-009. Antes: v0.18.0 lote 3: link do desenho, favoritos, paleta aleatória harmônica, controles sem efeito explicados e avisos visíveis — DEC-031. Antes: v0.17.0 lote 2: layout novo de desktop, com seções recolhíveis, histórico em miniaturas, seed digitável, PNG em 1×/2×/4× e uso por teclado — DEC-030. Antes: v0.16.0 lote 1: interface em português com seletor EN, fundo da paleta, desfazer com canvas, `npm run ui`, e três consertos (PNG cortado, Texto → Forma, miniaturas) — DEC-029, FIX-005, FIX-006, FIX-007. Antes: v0.15.0 Barroco + Vitoriano com esqueleto, `silhueta>=25%` **53/53** (DEC-028); v0.14.0 Art Deco + Geométrico com esqueleto (DEC-027); v0.13.0 Orgânico com esqueleto (DEC-024); v0.12.0 Minimal com esqueleto (DEC-023); v0.11.0 anti-repetição no sorteio: R e Surprise escolhem, entre até 12 candidatos, o que menos repete as últimas 10 imagens — silhueta + escolhas do gerador (DEC-022); colunas informativas `caras` e `escolhas` no `npm run seeds`. Nenhum desenho muda. Antes: v0.10.0 Celta + Islâmico com esqueleto (DEC-021), v0.9.0 régua de silhueta + piloto (DEC-020), v0.8.0 Barroco + Vitoriano, v0.7.0 Art Deco + Geométrico, v0.6.0 Botânico. GitHub Pages: `https://joaolucas-nds.github.io/vectorforge/`.

---

## ✅ Funcionando

- Tudo do v0.2.0: 8 estilos originais, sliders, 8 paletas, canvas customizável, text→form, pixel art, draw mode, 4 variações automáticas, export SVG/PNG/copy.
- **Ciclo de exploração (v0.5.0, DEC-015):** tudo redesenha na hora; 🎲 Surprise (Espaço) sorteia o que não estiver travado e nunca repete; cadeados; ↻ New seed (R); ↶ ↷ desfazer/refazer (60 estados); variações «Like this». FIX-001 segue valendo no New seed.
- **Canvas nunca abre vazio** (FIX-003): enquadramento com piso e re-enquadramento ao redimensionar/voltar a aba.
- **Botânico variado (v0.6.0, DEC-017):** árvore estocástica (40 formas em 40 seeds), Koch em 5 curvas, Dragon em 5 curvas com Symmetry = cópias giradas. Medido por `npm run seeds`.
- **Art Deco e Geométrico variados (v0.7.0, DEC-018):** os 12 tipos sorteiam variante de motivo, arranjo e acabamento pelo seed (ex.: medalhão com raios em cunha, degraus, leque ou alternados; tesselação com polígonos, estrelas, Truchet ou rosetas). Celta, Islâmico e Orgânico, que reusam esses geradores, não mudaram. Medido por `npm run seeds` e `npm run regress`. Roteiro visual 1–8 ok [relatado pelo dono, 2026-11-17].
- **Barroco e Vitoriano variados (v0.8.0, DEC-019):** 11 tipos sorteiam variante de motivo, arranjo e acabamento pelo seed (ex.: cartela oval, escudo ou lobada no Barroco; chanfrada ou arqueada no Vitoriano; volutas em espiral, conchas em leque, contas). Flourish e cartela do Vitoriano têm repertório próprio — antes eram iguais aos barrocos em 40 de 40 seeds. Medido por `npm run seeds` e `npm run regress`. Roteiro visual 1–7 ok [relatado pelo dono, 2026-11-17].
- **Esqueleto semeado — piloto (v0.9.0, DEC-020):** nos 4 tipos, o seed escolhe também a composição — medalhão em círculo, octógono, losango, quadrado, oval, arco ou sol nascente; padrão num campo (página, medalhão, losango, faixa, moldura, arco); mandala e símbolo com contorno, escala e arranjo próprios. Medido pela coluna `silhueta%` do `npm run seeds` (régua nova; desde v0.11.0 em `src/core/silhouette.js`). Roteiro visual 1–6 ok, «a receita convenceu» [relatado pelo dono, 2026-11-17].
- **Celta e Islâmico variados (v0.10.0, DEC-021):** os 12 tipos nascem com esqueleto semeado; borda e medalhão celtas, painel de tranças, espiral (tríscele), borda islâmica e shamsa com pingentes têm gerador próprio (antes emprestavam a moldura Art Deco, a mandala, a espiral do Orgânico). `islamic/girih` e `islamic/pattern` deixam de sair iguais. Roteiro visual 1–7 ok [relatado pelo dono, 2026-11-18].
- **Anti-repetição no R e no Surprise (v0.11.0, DEC-022):** cada clique sorteia até 12 candidatos (orçamento ~30 ms) e mostra o que menos repete as últimas 10 imagens — mesma silhueta ou mesmas escolhas do gerador. Medido pelo chat no `dist` (jsdom, 25 sessões de 10 R): `artdeco/pattern` e `celtic/spiral` de 100% para 8% das sessões com repetição; `geometric/symbol` e `celtic/knot` para 64%; tipos de cara única continuam em 100%. Sem texto no Text→Form e fora do Pixel Art (nesses dois, sorteio de antes). Roteiro visual 1–9 ok, incluindo o tempo do clique em canvas 1200 [relatado pelo dono, 2026-11-19].
- **Minimal variado (v0.12.0, DEC-023):** os 6 tipos nascem com esqueleto semeado — símbolo (contorno × miolo × escala × posição), marca (7 composições, girada e deslocada), linha (comprimento, 1–3 linhas, acento), grade (campo × tipo), círculos (6 arranjos em 4 direções), glyph assêmico sem texto. Silhueta 0% → 57–78%. Roteiro visual 1–9 ok [relatado pelo dono, 2026-11-21].
- **Orgânico variado (v0.13.0, DEC-024):** os 8 tipos nascem com esqueleto semeado por cima do ruído — folhas (5 arranjos), espiral (5 composições), galho (5 hábitos), flor (5 formas × 4 pétalas), mandala própria (contorno, inteira ou meia, motivo por anel), filotaxia (6 envelopes), ondas (orientação × extensão), flow (5 envelopes × 3 escalas). Silhueta 12–27% (ou 0%) → 37–73%. Roteiro visual 1–9 ok [relatado pelo dono, 2026-11-23].
- **Art Deco e Geométrico com esqueleto (v0.14.0, DEC-027):** canto (5 arranjos: único, par, oposto, quatro cantos, de costas), divisores (comprimento, três linhas, escalonado, partido; no Geométrico também corrente e ziguezague), molduras (caixa: página, recuada, retrato, paisagem, quadrada, e anel no Geométrico; parte: completa, só cantos, só barras), ornamento (escala × proporção), estrela (única, constelação, trio, rosa-dos-ventos, emoldurada), tesselação (campo × escala). Silhueta 0–22,6% → 37,8–74,1%. Roteiro visual 1–10 ok [relatado pelo dono, 2026-12-01].
- **Barroco e Vitoriano com esqueleto (v0.15.0, DEC-028):** divisores (comprimento, linhas, partido, em curva), cartelas (larga, alta, redonda, faixa × escala), molduras (caixa × parte), medalhão barroco (proporção da oval × escala), medalhão vitoriano (escala × montagem: fita com laço, camafeu, quadro), flourish (alta, curta, par, trio), coroa (fechada, aberta com laço, meia, oval × miolo). Silhueta 0–21,8% → 34,0–80,5%. Roteiro visual 1–11 ok [relatado pelo dono, 2026-12-02].
- **Interface PT/EN e consertos (v0.16.0, DEC-029):** dicionário único em `src/core/i18n.js`; tipos traduzidos no PT; fundo da paleta com botão para branco e preto; desfazer cobre o canvas; PNG e SVG saem no tamanho do canvas; Texto → Forma legível; miniaturas inteiras nos 53 tipos. Roteiro visual 1–9 ok [relatado pelo dono, 2026-12-22].
- **Layout de desktop (v0.17.0, DEC-030):** três colunas e a faixa «Parecidos com este» + «Histórico»; seções recolhíveis com resumo; dicas com mouse e teclado; seed digitável; PNG em três resoluções; o desenho rola com zoom alto. Medido por `npm run ui` (78/78) e no Chrome: contraste mínimo 5,58:1, nada cortado de 1024 a 1920 px. Roteiro visual 1–10 ok [relatado pelo dono, 2026-12-22].
- **Link, favoritos e avisos (v0.18.0, DEC-031):** um retrato único do desenho serve ao histórico, ao link e aos favoritos; link hostil ou estragado abre sem executar nada; controle sem efeito diz por quê; paleta aleatória com contraste conferido. Medido por `npm run ui` (121/121) e no Chrome: link abre idêntico em outra aba, 268 colagens seguidas sem perda. Roteiro visual 1–10 ok [relatado pelo dono, 2026-12-25].
- **Celular (v0.19.0, DEC-032):** em nove tamanhos, de 320×568 a 932×430, em PT e EN: canvas inteiro visível, sem rolagem lateral, nenhum alvo abaixo de 44 px. No Chrome com toque emulado: risco com o dedo, rolagem com zoom, giro da tela. O layout de computador ficou idêntico, pixel a pixel, à v0.18.0 em cinco tamanhos. `npm run ui` 137/137. **Roteiro visual do dono, num celular de verdade, pendente.**
- **Export PNG no modo Pixel Art** exporta o `px-canvas` corretamente (FIX-002).
- **Simplex Noise 2D** (`snoise`, `snoiseSetSeed`) integrado e reproducível por seed.
- **`genPhyllotaxis`** — tipo no estilo Organic, ângulo áureo + noise + anéis-guia.
- **Build step com esbuild (F3)**: `src/` modular (16 arquivos) → `npm run build` gera `dist/vectorforge.html`. Ver DEC-010.
- **NOVO — Motor L-System + estilo Botanical (F3)**: `src/generators/botanical.js` — `lsystemExpand`/`turtleToPath` (motor genérico) + 3 presets: `tree`, `koch`, `dragon`. Testado com verificação estrutural (contagem de subpaths/pontos condizente com cada curva) além de reprodutibilidade por seed. Ver DEC-011.
- **NOVO — GitHub Pages publicado.** Fonte: branch `main`, pasta raiz. `index.html` na raiz redireciona para `dist/vectorforge.html` (a raiz sozinha cairia no fallback do `README.md`, que é só um placeholder de uma linha).
- **NOVO — Flow Fields (`flow`, estilo Organic)**: partículas num campo de direções do `snoise`, dentro de um disco; Complexity → densidade, Symmetry → 1–8 cópias rotacionais. Ver DEC-013. Validada visualmente pelo dono em 2026-11-12 (roteiro 8/8) [relatado pelo dono].
- **NOVO — `npm run regress`**: instrumento de regressão versionado (`scripts/regress.mjs` + `scripts/regress-baseline.json`, 318 chaves). Ver DEC-014.
- **NOVO — `README.md` público**: o que é, como abrir (Pages), 9 estilos / 53 tipos, desenvolvimento.

---

## 🔧 Em Progresso

- **F4/B — mockup da nova interface APROVADO como está** [relatado pelo dono, 2026-11-15]: https://claude.ai/artifact/RVCGHQTZPrHk39ntQ7627f (DEC-016: PT com seletor EN). Spec `specs/261222-interface-nova.md`, em 4 lotes; as três respostas do dono estão em DEC-029. Lote 1 (v0.16.0, `40a3002`) entregue, roteiro ok. Lote 2 (v0.17.0, `5912657`) entregue, roteiro ok. Lote 3 (v0.18.0, `e82f80f`) entregue, roteiro ok. **Lote 4 (v0.19.0) na pasta**, à espera da WO 0027 e do roteiro do dono; com ele ok, a F4 fecha.
- **F5 — Variedade procedural:** lotes 1–3 (v0.6.0–v0.8.0), piloto do esqueleto (v0.9.0, roteiro 1–6 ok [relatado pelo dono, 2026-11-17]) e lote 4 Celta + Islâmico (v0.10.0) entregues — placar `formas>1: 52/53`, **`silhueta>=25%: 53/53`** (v0.15.0, com o lote B2). Roteiro do lote 4 1–7 ok [relatado pelo dono, 2026-11-18]. **Queixa de repetição, encerrada em 2026-12-22 (roteiro ok):** «em 10 cliques eu vi a mesma coisa umas 2-3 vezes» [relatado pelo dono, 2026-11-18] — medido: a maioria dos tipos tem 1–17 «caras» de silhueta em 200 seeds, e rever uma cara em 10 cliques acontece em ~100% das sessões (só `botanical/tree` escapa: 200 caras, 20%). Desde v0.11.0, R e Surprise evitam repetir as últimas 10 imagens (DEC-022); o que sobra de repetição é falta de caras — 19 tipos têm uma só (análise 261119). Roteiro da anti-repetição 1–9 ok [relatado pelo dono, 2026-11-19]. Frente A concluída: Minimal (v0.12.0, roteiro 1–9 ok) e Orgânico (v0.13.0) com esqueleto (DEC-023, DEC-024). Roteiro do Orgânico 1–9 ok [relatado pelo dono, 2026-11-23]. Frente B, escolhida pelo dono [relatado pelo dono, 2026-11-23] — o esqueleto nos 18 tipos dos lotes 2 e 3 abaixo de 25%: lote B1 Art Deco + Geométrico entregue em v0.14.0 (DEC-027), roteiro 1–10 ok [relatado pelo dono, 2026-12-01]. Lote B2 Barroco + Vitoriano entregue em v0.15.0 (DEC-028), roteiro 1–11 ok [relatado pelo dono, 2026-12-02]. A frente B fechou: os 53 tipos variam a silhueta e o critério de conclusão da F5 no ROADMAP (53/53) foi atingido; resta na F5 o item «Modificadores universais» — fechar a F5 sem ele ou fazê-lo é decisão do dono, ainda não tomada.
- **Ordem das frentes:** depois do piloto, o dono escolheu «parados primeiro» — Celta + Islâmico [relatado pelo dono, 2026-11-18]; a F4/B (implementação da nova interface) é a frente escolhida, junto com o roteiro da repetição, já ok [relatado pelo dono, 2026-12-22]. **Kit:** v1.173.1 — merges v1.162.1 (DEC-025, WO 0020), v1.170.0 (DEC-026, WO 0021), v1.172.0 (`8ab1264`) e v1.173.1 (2026-12-22, pelo bloco de git, sem WO; as Instruções não mudaram, nada a colar no painel); o v1.151.0, o v1.169.0 e o v1.173.0 foram substituídos sem ser fundidos. **Método C desde 2026-11-30 (DEC-026) — alarme:** erros que chegaram a um commit: 0 · WOs seguidas paradas por conteúdo: 0. A anti-repetição no sorteio entrou em v0.11.0: opção A da análise `meta/analises/261119-ANALISE-anti-repeticao.md`, aprovada pelo dono com as marcações da §5 [relatado pelo dono, 2026-11-19].

---

## ❌ Quebrado / Com Problema

- **Simetria não age em 32 dos 53 tipos** (Complexidade em 4, Preenchimento em 6). Desde v0.18.0 a interface avisa; fazer agir está no IDEAS.
- **«Baixar SVG» no pixel art** entrega o último desenho vetorial, não os pixels. Antigo, achado ao ler o código em 2026-12-22; decidir entre desabilitar e exportar os pixels como SVG.

---

## 📋 Backlog (curto prazo — itens acionáveis)

- [ ] **Decisão do dono: `npm run ui` no `allow` de `.claude/settings.json` e uma linha dele no `CLAUDE.md`.** Na WO 0024 o Code rodou sem pedir aprovação, então não há pressa. O chat não gravou esses dois arquivos: a trava de segurança recusou (2026-12-22).
- [ ] Adicionar JSDoc às funções geradoras do v0.1.0 (`genADMedallion`, `genBQFrame`, etc.). Art Deco e Geométrico já têm (v0.7.0); Barroco e Vitoriano também (v0.8.0), exceto `genVicWreath`.
- [ ] Testar `dist/vectorforge.html` em Firefox e Safari.
- [ ] Avaliar fallback de `DM Mono`/`Fraunces` (Google Fonts) offline.
- [ ] Sincronizar `snoiseSetSeed` em `genPixelArt()` caso um gerador de pixel art baseado em noise seja adicionado (Armadilha 7 no CONTEXT.md).
- [ ] **`.gitattributes` com `* text=auto eol=lf`** — o Git do Windows do dono avisa «LF will be replaced by CRLF» em toda WO (autocrlf), e o relatório da WO 0002 chegou a afirmar CRLF onde o disco tinha LF. Fixar LF no repo encerra a ambiguidade. Pequeno; entra na próxima WO que tocar estrutura.
- [ ] **Definir política de CI** (GitHub Actions) para rodar `npm run regress` e garantir que `dist/vectorforge.html` nunca fique dessincronizado de `src/` — o instrumento já existe (DEC-014). Baixa prioridade enquanto for projeto de mantenedor único.
- [ ] **Licença:** o repositório é público e não declara licença (sem licença, ninguém tem permissão legal de reusar o código). Decisão do dono — o README não traz seção de licença até lá.

---

## 💬 Última conversa

> Rolante: só as entradas mais recentes. As anteriores estão nos logs do dia: 2026-11-11 a 2026-11-15 em `logs/2026-11-11.md`, `logs/2026-11-12.md` e `logs/2026-11-15.md`; WO 0005 (2026-11-15), WO 0007 (2026-11-16), WO 0009 e WO 0011 (2026-11-17) em `logs/2026-11-15.md`, `logs/2026-11-16.md` e `logs/2026-11-17.md` (enxugado pela WO 0014); 2026-11-18 a 2026-11-21 em `logs/2026-11-18.md` a `logs/2026-11-21.md` (enxugado no fecho de 2026-12-02).


**2026-11-23** - WO 0018 conferida (`04ae54f`, 14 arquivos iguais a simulacao do chat); roteiro do Organico 1-9 ok [relatado pelo dono, 2026-11-23]; frente A concluida. Dono escolheu a frente B. A conversa iniciada em 2026-11-19 fecha aqui (brief `../261123-HANDOFF-BRIEF.md`). Proximo: lote B1 (Art Deco + Geometrico) numa conversa nova.

**2026-11-25** - WO 0019 conferida (`adc8a90`). Merge do kit v1.135.0 -> v1.162.1 (WO 0020, so doc/config, DEC-025): CEREBRO e Instrucoes fundidos sobre o pacote, `meta/GUIA-DO-KIT.md` novo, skills/modelo de WO/LOG-TEMPLATE do pacote, CONTEXT com «Build e validacao». Fecha quando o dono colar as Instrucoes no painel. Proximo: lote B1 (Art Deco + Geometrico).

**2026-11-30** - WO 0020 conferida (`8ba5549`, empurrado); merge v1.162.1 fechado (6/6 carimbos, painel colado [relatado pelo dono, 2026-11-30]). Cartas 01 e 02 do KCM: o v1.169.0 foi substituido pelo v1.170.0. Dono adotou o metodo C [relatado pelo dono, 2026-11-30]; merge do kit v1.170.0 pelo `_DELTA.md` (WO 0021, de conferencia, DEC-026). Proximo: lote B1 (Art Deco + Geometrico).

**2026-12-01** - WO 0021 conferida (`c9acc98`, empurrado; 6/6 carimbos v1.170.0); painel colado [relatado pelo dono, 2026-12-01]; merge v1.170.0 fechado. Primeiro ciclo do metodo C: alarme 0/0. Carta 03 ao KCM (aviso de lido). Proximo: lote B1 (Art Deco + Geometrico).

**2026-12-01 (lote B1)** - Lote B1 da F5 na pasta pelo chat (metodo C): esqueleto semeado nos 8 tipos do Art Deco e do Geometrico abaixo de 25% (DEC-027, spec `specs/261201-esqueleto-b1.md`), v0.14.0, `silhueta>=25%` 35/53 -> 43/53, regress 46 chaves so do lote. WO 0022 (conferencia: build, regress e seeds no Windows). Proximo: roteiro do dono do B1; depois o lote B2 (Barroco + Vitoriano).

**2026-12-01 (fecho do B1)** - WO 0022 conferida (`5bb8a29`, empurrado; os 3 gerados no Windows com o mesmo sha1 da simulacao do chat); roteiro do B1 1-10 ok [relatado pelo dono, 2026-12-01]. Carta 04 do KCM: merge do kit v1.172.0 pelo `_DELTA.md` (fusao de tres vias, 0 conflitos), versionado pelo bloco de git. Proximo: lote B2 (Barroco + Vitoriano).

**2026-12-01 (lote B2)** - Bloco conferido (`8ab1264`); merge v1.172.0 fechado; carta 05 ao KCM. Lote B2 da F5 na pasta pelo chat: esqueleto nos 10 tipos do Barroco e do Vitoriano (DEC-028, spec `specs/261201-esqueleto-b2.md`), v0.15.0, `silhueta>=25%` 43/53 -> 53/53, regress 56 chaves so do lote. WO 0023 (conferencia). Proximo: roteiro do dono do B2; depois decidir a proxima frente (F4/B, ou o que o dono escolher).

**2026-12-02** - WO 0023 conferida (`edcc832`, empurrado; os 3 gerados no Windows com o mesmo sha1 da simulacao do chat); roteiro do B2 1-11 ok [relatado pelo dono, 2026-12-02]. Frente B fechada; F5 com o criterio de conclusao atingido (53/53). A conversa iniciada em 2026-11-25 fecha aqui (brief `../261202-HANDOFF-BRIEF.md`). Proximo: o dono escolhe a frente (F4/B, fechar a F5 ou os Modificadores universais).

**2026-12-22** - Fecho anterior conferido (`f1d4768`, 5 arquivos, empurrado). Merge do kit v1.172.0 -> v1.173.1 pelo `_DELTA.md` (carta 06 do KCM; 0 conflitos; inventario aprovado pelo dono); o pacote v1.173.0, mais velho apesar da data mais nova, foi descartado. A ponte gravou em `.claude/`. Dono escolheu a F4/B com o roteiro da repeticao junto [relatado pelo dono, 2026-12-22]. Proximo: roteiro da repeticao e spec da F4/B.

**2026-12-22 (spec da F4/B)** - Bloco do merge conferido (`057098f`, 10 arquivos, empurrado). Roteiro da repeticao entregue ao dono. Spec da interface nova na pasta, com 5 defeitos medidos na v0.15.0. Proximo: as tres respostas do dono e o resultado do roteiro; depois, lote 1 (v0.16.0).

**2026-12-22 (lote 1 da F4/B)** - Bloco da spec conferido (`9aed569`). Dono: sim as tres recomendacoes e roteiro da repeticao ok [relatado pelo dono, 2026-12-22]. Lote 1 na pasta pelo chat (DEC-029, FIX-005 a FIX-007), v0.16.0, regress 0 mudancas, `npm run ui` 45/45. WO 0024 (conferencia). Proximo: roteiro do dono do lote 1; depois o lote 2 (layout de desktop).

**2026-12-22 (lote 2 da F4/B)** - WO 0024 conferida (`40a3002`, empurrado; o `dist` do Windows com o mesmo sha1 da simulacao); roteiro do lote 1 1-9 ok [relatado pelo dono, 2026-12-22]. Lote 2 na pasta pelo chat (DEC-030), v0.17.0, regress 0 mudancas, `npm run ui` 78/78. WO 0025 (conferencia). Proximo: roteiro do dono do lote 2; depois o lote 3 (estados, link, favoritos, paleta).

**2026-12-22 (lote 3 da F4/B)** - WO 0025 conferida (`5912657`, empurrado; `dist` do Windows igual a simulacao); o Code relatou que nao leu o diff inteiro. Roteiro do lote 2 1-10 ok [relatado pelo dono, 2026-12-22]. Lote 3 na pasta pelo chat (DEC-031, FIX-008), v0.18.0, regress 0 mudancas, `npm run ui` 121/121. WO 0026 (conferencia). Proximo: roteiro do dono do lote 3; depois o lote 4 (celular).

**2026-12-25 (lote 4 da F4/B)** - WO 0026 conferida (`e82f80f`, empurrado; `dist` do Windows igual a simulacao); roteiro do lote 3 1-10 ok [relatado pelo dono, 2026-12-25]. Lote 4 na pasta pelo chat (DEC-032, FIX-009, este achado pelo Code), v0.19.0, regress 0 mudancas, `npm run ui` 137/137. Circular do KCM (passo manual com comando pronto) fundida no CEREBRO. WO 0027 (conferencia). Proximo: roteiro do lote 4 num celular; com ele ok, fechar a F4 e escolher a frente seguinte.
