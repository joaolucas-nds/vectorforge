# HISTORICO.md — Conhecimento Consolidado

> **Opcional.** Arquivo-baú para conhecimento denso que já foi aprendido e não muda mais — guias técnicos, análises de viabilidade, notas de migração, a pesquisa densa feita na partida (API, algoritmos) — que tornariam o CONTEXT pesado demais.
> Não é lido no início da conversa; o assistente consulta sob demanda quando o assunto aparece.

---

## 1. Análise de viabilidade: geração procedural de SVG no browser (2026-06-23)

Esta análise foi feita antes da implementação do v0.1.0 para confirmar que o escopo era realizável sem server-side.

**Pergunta central:** é possível gerar ornamentos Art Deco, Baroque, Victorian, Celtic, Islamic, etc. proceduralmente em qualidade suficiente para uso profissional, usando só JS no browser?

**Resposta:** Sim, com as seguintes premissas:

- **SVG é matemática**: toda forma vetorial é descrita por coordenadas e curvas. Com trigonometria básica (`Math.sin`, `Math.cos`, `Math.PI`) e Bézier cúbicas/quadráticas, é possível reproduzir fielmente os padrões geométricos de todos os estilos mencionados.
- **Art Deco**: raios, polígonos regulares, concentricidade → `polyPath()`, `starPath()`, circles + linhas radiais. Padrão matemático simples.
- **Baroque**: scrollwork = curvas Bézier cúbicas com pontos de controle deslocados para fora; foliage = variações asimétricas. Reproduzível sem aleatoriedade, mas seed adiciona variação.
- **Celtic knot**: entrelaçamento real exige grafos de região e algoritmos de planaridade (complexo). A abordagem adotada usa caminhos curvos alternados em raios variáveis — não é um nó celta matematicamente correto, mas visualmente evocativo e suficiente para uso decorativo.
- **Islamic geometry**: estrelas (starPath com n=6,8,10,12) + polígonos nested + tesselações hexagonais. Matematicamente limpo.
- **Organic**: Bézier com pontos de controle deslocados + recursão (branch) + espiral paramétrica.

**Qualidade para uso profissional:** SVG gerado é matematicamente limpo (sem artefatos raster), escalável infinitamente, editável em qualquer editor vetorial. Limite: não é "desenhado à mão" — traços têm aparência paramétrica. Para alguns usos (livros, luxury branding), um artista humano ainda é preferível. Para design digital, social media, templates, é plenamente suficiente.

**Alternativas avaliadas e descartadas:**
- **Potrace / autotrace**: converte raster → vetor; não é procedural, exige imagem de entrada.
- **p5.js / Paper.js**: libs de canvas; adicionariam dependências e não exportam SVG limpo nativamente.
- **D3.js**: excelente para dados, mas overhead desnecessário para formas geométricas puras.
- **Geração via difusão (Stable Diffusion, etc.)**: produz raster, não vetor; incompatível com o requisito de "SVG limpo para Figma/Inkscape".

---

## 2. Guia técnico: como adicionar um novo estilo de arte (referência estável)

Este guia é válido para a arquitetura do v0.1.0. Se a arquitetura mudar significativamente, atualizar aqui.

**Passo a passo para adicionar, ex., o estilo "Bauhaus":**

1. **Adicionar ao array `STYLES`** em `vectorforge.html`:
   ```js
   { id: 'bauhaus', name: 'Bauhaus', icon: 'bhs' }
   ```

2. **Adicionar o ícone SVG** no objeto `icons` dentro de `buildStyleGrid()` — chave `'bhs'`, valor string de elementos SVG no viewBox 40×40.

3. **Registrar os tipos** em `TYPES_BY_STYLE`:
   ```js
   bauhaus: ['composition', 'frame', 'divider', 'circle', 'grid', 'symbol']
   ```

4. **Implementar os geradores** — funções `genBHScomposition(cx, cy, sz, ...)`, etc. Assinatura padrão:
   ```js
   function genBHScomposition(cx, cy, sz, comp, sym, rnd, SO, FG, FG2, sw) {
     // retorna string com elementos SVG
     return parts.join('\n');
   }
   ```

5. **Registrar no objeto `generators`** dentro de `generateContent()`:
   ```js
   bauhaus: {
     composition: () => genBHScomposition(cx, cy, sz, comp, sym, rnd, SO, FG, FG2, sw),
     // ...
   }
   ```

6. **Testar**: selecionar o novo estilo na UI, variar todos os parâmetros, testar em canvas 400×400 e 16:9, exportar SVG e abrir no Figma.

**Dica de performance:** se o gerador criar muitos elementos (> 2000 paths), testar em máquinas lentas. SVG com 5000+ elementos pode ter scroll/zoom lento no browser.

---

## 3. Notas sobre compatibilidade de export (2026-06-23)

**SVG exportado pelo VectorForge:**
- Declaração XML: `<?xml version="1.0" encoding="UTF-8"?>`
- Namespace: `xmlns="http://www.w3.org/2000/svg"` no elemento raiz.
- Nenhuma folha de estilo CSS embutida — estilos são inline via atributos (`fill=`, `stroke=`, `stroke-width=`).
- Sem `<defs>`, sem `<use>`, sem `<symbol>` — tudo flat, máxima compatibilidade.

**Compatibilidade testada/esperada:**
- **Figma**: importa SVG diretamente; atributos inline são preservados. ✅
- **Inkscape**: suporte SVG nativo completo. ✅
- **Adobe Illustrator**: importa SVG; atributos inline funcionam. ✅
- **Affinity Designer**: importa SVG; suporte a atributos inline. ✅
- **CorelDraw**: importa SVG via "Importar → SVG"; atributos inline funcionam. ✅ (versões recentes)
- **Canva**: aceita SVG no upload; renderiza via browser engine. ✅ (com limitações de edição)

**PNG @2x**: gerado via `canvas.toBlob()` com escala 2×. 96 DPI × 2 = 192 DPI efetivos, suficiente para print até ~A5 em 150 DPI.

**Pixel Art export**: BUG CONHECIDO — ver STATUS.md. A função `xPNG()` atual não distingue o modo; usa sempre `#main-svg`. Fix planejado para F2.

---

## 4. Integração da atualização do Kit de Contexto (2026-07-03)

Registro do processo de comparação/adaptação, útil se uma futura atualização do Kit gerar dúvida semelhante.

**O que foi comparado:** a Instrução do Projeto vigente até então (curta, cerca de 20 linhas, sem seções de ASU/config/commit/gitignore/README) contra `instrucoes-dev__template-update.txt` trazido pelo usuário — uma versão mais rica do mesmo arquivo, com parágrafos novos.

**Diferenças encontradas, por categoria:**

1. **Protocolo de releitura do mount** — novo. Sempre que o usuário sinalizar upload (mesmo sem nomear arquivo), reler `/mnt/project/` antes de responder, nunca de memória. Adotado sem atrito — já era boa prática implícita, agora é regra explícita.
2. **Escopo do ASU ampliado** — este foi o ponto que gerou conflito real (não superficial) com o DEC-007 vigente. O Kit novo permite ASU em `DECISIONS.md`/`CONTEXT.md` (heading estável), enquanto DEC-007 original dizia "ASU só para código". Resolvido com DEC-009: adotamos a ampliação, mas restrita a anexos isolados (nova entrada DEC-N/FIX-N no fim do DECISIONS; edição aditiva isolada no CONTEXT) — não para qualquer edição nesses arquivos.
3. **Entrega de instrução ASU sempre como download** — o Kit novo já adota isso como padrão. Nosso DEC-008 (que era um desvio registrado) convergiu — deixou de ser exceção.
4. **Parágrafos operacionais novos, sem conflito** — feedback de ASU registrado antes de fechar sessão; nome de download simples (sem prefixo de pasta); recomendação de configuração explícita a cada fim de sessão; bloco de commit sempre entregue separado; `.gitignore` entregue na primeira leva que criar estrutura; `README.md` atualizado só quando a estrutura estabilizar (com aviso se for adiado). Todos adotados sem alteração — nenhum contradizia nada que já tínhamos.

**Lição para a próxima atualização do Kit:** o processo que funcionou foi (a) pedir/localizar o texto exato da versão nova (não confiar em memória do que "provavelmente" mudou), (b) diff mental categoria por categoria contra o CEREBRO.md e a Instrução do Projeto vigentes, (c) para cada diferença, perguntar "isso contradiz uma decisão já registrada (DEC-N), ou é só uma adição sem atrito?" — só o primeiro caso exige uma DEC nova; o resto é aplicação direta.

---

## 5. Revisões antigas do CEREBRO.md (relato, 2026-06-30 e 2026-07-03)

Movido do topo do `CEREBRO.md` no merge do Kit v1.135.0 (2026-11-11, DEC-012): é relato de integração, não regra. As regras de ASU citadas aqui foram descontinuadas por DEC-012.

### Mudanças nesta revisão (2026-06-30)

Mesclado com a atualização do Kit trazida pelo usuário nesta data, mais dois desvios específicos deste projeto:

- **Nova seção** "Recomendação de configuração (fim de sessão)" — incorporada do Kit sem alteração.
- **Seção ASU reescrita** — incorpora a distinção do Kit entre arquivos NOVOS (sempre download) e EDIÇÃO de existentes, nomenclatura `AAAA-MM-DD-asuNNNN.yaml`, **e dois desvios registrados deste projeto**: DEC-007 (modelo híbrido — ASU só para código, arquivo completo para toda a documentação) e DEC-008 (instruções ASU deste projeto são SEMPRE entregues como arquivo para download, mesmo editando arquivo existente — o Kit por padrão pede bloco inline nesse caso; aqui não). Motivo registrado em DECISIONS.md.
- **Tabela de arquivos**: mantido `HISTORICO.md` (nome em uso desde a fundação do projeto) em vez de `HISTORY.md` que a atualização do Kit trouxe — mesmo papel, só preservando a convenção PT-BR já estabelecida aqui.
- Nada foi removido do conjunto de princípios universais do Kit.

### Mudanças nesta revisão (2026-07-03)

Nova atualização do Kit trazida pelo usuário (`instrucoes-dev__template-update.txt`, versão mais rica que a anterior) comparada e integrada:

- **Seção ASU refinada via DEC-009**: o Kit novo formaliza exatamente o que DEC-007 já cogitava como possibilidade futura — ASU pode tocar `DECISIONS.md` (só anexar DEC-N/FIX-N novo) e `CONTEXT.md` (só edição isolada e aditiva), além de código. Docs rolantes (STATUS/CHANGELOG/IDEAS/GLOSSARY/ROADMAP/HISTORICO) continuam sempre arquivo completo — nisso o Kit novo concorda com DEC-007 original. Ver DEC-009 em DECISIONS.md para o ADR completo.
- **DEC-008 convergiu com o Kit**: a entrega de instrução ASU sempre como arquivo para download, que era um desvio registrado deste projeto, agora é o padrão do próprio Kit atualizado. Deixa de ser exceção.
- **Novos parágrafos adotados sem alteração**: protocolo de reler o mount quando o usuário sinalizar upload (mesmo sem nomear o arquivo); feedback de ASU registrado no IDEAS antes de fechar a sessão; nome de download simples (sem prefixo de pasta); recomendação de configuração explícita a cada fim de sessão; bloco de commit sempre entregue ao concluir mudança versionada; `.gitignore` entregue na primeira leva que cria estrutura; `README.md` atualizado quando a estrutura estabilizar (com aviso explícito se for adiado).
- **Instruções do Projeto (arquivo curto, fora do CEREBRO) regeneradas** para incorporar os parágrafos acima — ver `INSTRUCOES-PROJETO.md` entregue nesta sessão.
