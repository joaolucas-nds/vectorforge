# WO 0018 — F5, lote 5b: Orgânico com esqueleto semeado (8 tipos) + roteiro do Minimal · v0.13.0

> **Tipo:** mista — gerador (`src/generators/organic.js` reescrito INTEIRO pelo chat; Edições 1–2 no dispatcher) + versão + linhas de base + registro.
> **Config sugerida:** modelo mais capaz (Opus) · `/effort medium` — mudança INTENCIONAL de saída em 8 tipos.
> **Pré-requisito:** commit `f3c187e`, `node_modules/` presente.
> **Base:** relato do dono no chat em 2026-11-21 («Roteiro do Minimal 1–9 ok; segue para o lote 5b (Orgânico).»); frente A (DEC-023). `specs/261121-esqueleto-organico.md`; folhas de contato `../261121-lote5b-organico-10-seeds.png` (antes dos últimos ajustes de tamanho) e `../261121-lote5b-flower-spiral-12.png` (depois) na pasta-pai.
> **Arquivos que o chat gravou no disco e esta WO versiona:**
>   - `src/generators/organic.js` — sha1 `8e1d9d270bcc3714e4583df3a8dee31ffab1caa9`
>   - `specs/261121-esqueleto-organico.md` — sha1 `d9ebfcd0afa437085fa01963e5cf38dbb262d1f3`
>   - `logs/2026-11-21.md` — sha1 `94517b845081ef42972395aca3ac75a666f46123`
> **`organic.js` foi reescrito INTEIRO pelo chat; a spec e o log do dia são novos.** Não edite: confira o hash e versione.
> **Âncora semântica:** linha inteira; trecho que não bater EXATAMENTE (1 ocorrência) → **PARE e reporte**.
> **Idempotência:** texto novo inteiro presente → **PULE** e diga no relatório. CHANGELOG: depois de trocar `{DATA}`, já aplicada = `grep -c "^## \[0.13.0\] — 20" meta/CHANGELOG.md` dá **1**.
> **Âncoras lidas em** commit `f3c187e`.
> **Próximo comando:** nenhum — esta WO já traz o registro. **Não rode `/wrap` depois.**

> **Canal dos meta neste ciclo = CODE.** Esta WO É o registro.

---

## 1. Por que

Segunda metade da frente A [relatado pelo dono, 2026-11-20]. `spiral`, `flower`, `mandala` e `phyllotaxis` saíam iguais para qualquer seed; `leaf`, `branch`, `wave` e `flow` variavam pelo ruído dentro do mesmo contorno. Junto, o registro do roteiro do Minimal, 1–9 ok [relatado pelo dono, 2026-11-21]. Tudo prototipado, medido e conferido a olho pelo chat; a WO foi simulada a partir do próprio texto num clone de `f3c187e`.

## Inventário — de onde saiu a lista de edições

- **Gerador:** `grep -n "^export function" src/generators/organic.js` no commit `f3c187e` devolve 7 funções; no arquivo do chat, 8 (`genOrganicMandala` nova). O arquivo vem inteiro.
- **Dispatcher:** import (Edição 1) e a entrada `mandala` (Edição 2). As outras sete entradas não mudam: as funções mantêm nome e assinatura.
- **`genMandala`** (`geometric.js`) não muda: segue servindo ao Geométrico, ao fallback e ao Text→Form vazio.
- **Versão:** `package.json` (1), `package-lock.json` (2). **Registro:** CONTEXT (2), STATUS (5), ROADMAP, CHANGELOG, DECISIONS, IDEAS, spec do Minimal.
- Total: **17 edições** em **10 arquivos**, mais 3 arquivos do chat, as duas linhas de base regravadas e o `dist/`.

---

## Edição 0 — preparo (antes de editar)

1. `sha1sum src/generators/organic.js specs/261121-esqueleto-organico.md logs/2026-11-21.md` → bate com o cabeçalho. Diferente: **PARE**.
2. `git status --short` → exatamente ` M src/generators/organic.js`, `?? logs/2026-11-21.md`, `?? meta/workorders/261121-wo0018-esqueleto-organico.md`, `?? specs/261121-esqueleto-organico.md`. Outra linha: **PARE**.
3. **Prova de vida:** `npm run regress | grep -c "MUDOU:"` → **42** com o `organic.js` do chat e o dispatcher ainda velho (o `mandala` só muda na Edição 2). Se der outro número, relate antes de seguir.

## Edição 1 — `src/core/generate.js` · import do genOrganicMandala

**Âncora**:

```
import { genOrganicLeaf, genOrganicSpiral, genOrganicBranch, genOrganicFlower, genWave, genPhyllotaxis, genFlowField } from '../generators/organic.js';
```

**Substituir por:**

```
import { genOrganicLeaf, genOrganicSpiral, genOrganicBranch, genOrganicFlower, genOrganicMandala, genWave, genPhyllotaxis, genFlowField } from '../generators/organic.js';
```

## Edição 2 — `src/core/generate.js` · organic/mandala com gerador próprio

**Âncora**:

```
    mandala:      () => genMandala(cx, cy, sz, 8, layers, comp, rnd, SO, FG, FG2, sw),
```

**Substituir por:**

```
    mandala:      () => genOrganicMandala(cx, cy, sz, comp, sym, rnd, SO, FG, FG2, sw),
```

## Edição 3 — `package.json` · versão 0.13.0

**Âncora**:

```
  "version": "0.12.0",
```

**Substituir por:**

```
  "version": "0.13.0",
```

## Edição 4 — `package-lock.json` · versão 0.13.0 (raiz)

**Âncora**:

```
  "name": "vectorforge",
  "version": "0.12.0",
```

**Substituir por:**

```
  "name": "vectorforge",
  "version": "0.13.0",
```

## Edição 5 — `package-lock.json` · versão 0.13.0 (pacote raiz)

**Âncora**:

```
      "name": "vectorforge",
      "version": "0.12.0",
```

**Substituir por:**

```
      "name": "vectorforge",
      "version": "0.13.0",
```

## Edição 6 — `meta/CONTEXT.md` · inventário: Orgânico

**Âncora**:

```
| **organic** | `src/generators/organic.js` | leaf, spiral, branch, flower, mandala, wave, phyllotaxis, flow | `genOrganicLeaf` (usa `snoise`), `genOrganicSpiral`, `genOrganicBranch`, `genOrganicFlower`, `genMandala`‡ (reuso, n=8), `genWave` (usa `snoise`), `genPhyllotaxis` (usa `snoise`), `genFlowField` (usa `snoise`; disco de raio `sz`, ver DEC-013) |
```

**Substituir por:**

```
| **organic** | `src/generators/organic.js` | leaf, spiral, branch, flower, mandala, wave, phyllotaxis, flow | `genOrganicLeaf`, `genOrganicSpiral`, `genOrganicBranch`, `genOrganicFlower`, `genOrganicMandala`, `genWave`, `genPhyllotaxis`, `genFlowField` (DEC-013) — com esqueleto semeado desde v0.13.0 (DEC-024): arranjo, hábito, composição, envelope e orientação por cima do ruído (`snoise`), que segue dando a textura; até v0.12.0, `mandala` era a `genMandala`‡ geométrica com n = 8 |
```

## Edição 7 — `meta/CONTEXT.md` · padrão de reuso: Orgânico saiu

**Âncora**:

```
**Padrão de reuso:** vários estilos reaproveitam geradores de outros (Organic reusa `genMandala`; Victorian reusa `genBQAcanthus`/`genBQCartouche`; até v0.9.0, Celtic/Islamic reusavam `genADFrame`/`genMandala`/`genOrganicSpiral`, DEC-021). Isso é intencional — reduz duplicação — mas significa que uma mudança em `genADFrame`, por exemplo, afeta visualmente todos os estilos que a chamam. Conferir todos os estilos que reusam antes de alterar um gerador compartilhado. Como o reuso é sempre wireado em `generate.js` (nunca dentro do arquivo do estilo em si), basta grepar `generate.js` por `genXxx` para ver todos os pontos de reuso de um gerador. **Desde a F5 (DEC-018), gerador compartilhado só varia com o seed quando o estilo dono pede:** `genADFrame` e `genMandala` recebem `vary` (padrão `false`) no fim da assinatura, e em `genDivider`/`genPattern` só os ramos do estilo do lote sorteiam — quem reusa continua recebendo o desenho de sempre, e o `npm run regress` não vaza para fora do lote. **Reuso dentro do mesmo lote (DEC-019):** `genBQAcanthus` e `genBQCartouche` recebem `style` (`'baroque'` · `'victorian'`) e cada estilo sorteia de um repertório próprio — até v0.7.0, `victorian/flourish` e `victorian/cartouche` eram cópias byte a byte de `baroque/acanthus` e `baroque/cartouche`.
```

**Substituir por:**

```
**Padrão de reuso:** vários estilos reaproveitam geradores de outros (Victorian reusa `genBQAcanthus`/`genBQCartouche`; até v0.9.0, Celtic/Islamic reusavam `genADFrame`/`genMandala`/`genOrganicSpiral`, DEC-021). Isso é intencional — reduz duplicação — mas significa que uma mudança em `genADFrame`, por exemplo, afeta visualmente todos os estilos que a chamam. Conferir todos os estilos que reusam antes de alterar um gerador compartilhado. Como o reuso é sempre wireado em `generate.js` (nunca dentro do arquivo do estilo em si), basta grepar `generate.js` por `genXxx` para ver todos os pontos de reuso de um gerador. **Desde a F5 (DEC-018), gerador compartilhado só varia com o seed quando o estilo dono pede:** `genADFrame` e `genMandala` recebem `vary` (padrão `false`) no fim da assinatura, e em `genDivider`/`genPattern` só os ramos do estilo do lote sorteiam — quem reusa continua recebendo o desenho de sempre, e o `npm run regress` não vaza para fora do lote. **Reuso dentro do mesmo lote (DEC-019):** `genBQAcanthus` e `genBQCartouche` recebem `style` (`'baroque'` · `'victorian'`) e cada estilo sorteia de um repertório próprio — até v0.7.0, `victorian/flourish` e `victorian/cartouche` eram cópias byte a byte de `baroque/acanthus` e `baroque/cartouche`.
```

## Edição 8 — `meta/STATUS.md` · versão atual 0.13.0

**Âncora**:

```
**[0.12.0]** — F5, lote 5a: os 6 tipos do Minimal com esqueleto semeado (DEC-023) — `silhueta>=25%` 28/53. Antes: v0.11.0 anti-repetição no sorteio: R e Surprise escolhem, entre até 12 candidatos, o que menos repete as últimas 10 imagens — silhueta + escolhas do gerador (DEC-022); colunas informativas `caras` e `escolhas` no `npm run seeds`. Nenhum desenho muda. Antes: v0.10.0 Celta + Islâmico com esqueleto (DEC-021), v0.9.0 régua de silhueta + piloto (DEC-020), v0.8.0 Barroco + Vitoriano, v0.7.0 Art Deco + Geométrico, v0.6.0 Botânico. GitHub Pages: `https://joaolucas-nds.github.io/vectorforge/`.
```

**Substituir por:**

```
**[0.13.0]** — F5, lote 5b: os 8 tipos do Orgânico com esqueleto semeado (DEC-024) — `silhueta>=25%` 35/53. Antes: v0.12.0 Minimal com esqueleto (DEC-023); v0.11.0 anti-repetição no sorteio: R e Surprise escolhem, entre até 12 candidatos, o que menos repete as últimas 10 imagens — silhueta + escolhas do gerador (DEC-022); colunas informativas `caras` e `escolhas` no `npm run seeds`. Nenhum desenho muda. Antes: v0.10.0 Celta + Islâmico com esqueleto (DEC-021), v0.9.0 régua de silhueta + piloto (DEC-020), v0.8.0 Barroco + Vitoriano, v0.7.0 Art Deco + Geométrico, v0.6.0 Botânico. GitHub Pages: `https://joaolucas-nds.github.io/vectorforge/`.
```

## Edição 9 — `meta/STATUS.md` · funcionando: roteiro do Minimal e Orgânico variado

**Âncora**:

```
- **Minimal variado (v0.12.0, DEC-023):** os 6 tipos nascem com esqueleto semeado — símbolo (contorno × miolo × escala × posição), marca (7 composições, girada e deslocada), linha (comprimento, 1–3 linhas, acento), grade (campo × tipo), círculos (6 arranjos em 4 direções), glyph assêmico sem texto. Silhueta 0% → 57–78%. Roteiro do dono pendente.
```

**Substituir por:**

```
- **Minimal variado (v0.12.0, DEC-023):** os 6 tipos nascem com esqueleto semeado — símbolo (contorno × miolo × escala × posição), marca (7 composições, girada e deslocada), linha (comprimento, 1–3 linhas, acento), grade (campo × tipo), círculos (6 arranjos em 4 direções), glyph assêmico sem texto. Silhueta 0% → 57–78%. Roteiro visual 1–9 ok [relatado pelo dono, 2026-11-21].
- **Orgânico variado (v0.13.0, DEC-024):** os 8 tipos nascem com esqueleto semeado por cima do ruído — folhas (5 arranjos), espiral (5 composições), galho (5 hábitos), flor (5 formas × 4 pétalas), mandala própria (contorno, inteira ou meia, motivo por anel), filotaxia (6 envelopes), ondas (orientação × extensão), flow (5 envelopes × 3 escalas). Silhueta 12–27% (ou 0%) → 37–73%. Roteiro do dono pendente.
```

## Edição 10 — `meta/STATUS.md` · em progresso: placar e próximo passo da F5

**Âncora**:

```
- **F5 — Variedade procedural:** lotes 1–3 (v0.6.0–v0.8.0), piloto do esqueleto (v0.9.0, roteiro 1–6 ok [relatado pelo dono, 2026-11-17]) e lote 4 Celta + Islâmico (v0.10.0) entregues — placar `formas>1: 47/53`, **`silhueta>=25%: 28/53`** (v0.12.0, com o Minimal). Roteiro do lote 4 1–7 ok [relatado pelo dono, 2026-11-18]. **O dono ainda vê repetição:** «em 10 cliques eu vi a mesma coisa umas 2-3 vezes» [relatado pelo dono, 2026-11-18] — medido: a maioria dos tipos tem 1–17 «caras» de silhueta em 200 seeds, e rever uma cara em 10 cliques acontece em ~100% das sessões (só `botanical/tree` escapa: 200 caras, 20%). Desde v0.11.0, R e Surprise evitam repetir as últimas 10 imagens (DEC-022); o que sobra de repetição é falta de caras — 19 tipos têm uma só (análise 261119). Roteiro da anti-repetição 1–9 ok [relatado pelo dono, 2026-11-19]. Minimal com esqueleto em v0.12.0 (DEC-023; frente A escolhida pelo dono [relatado pelo dono, 2026-11-20]). Próximo: Orgânico (lote 5b) e o esqueleto nos 19 tipos dos lotes 2 e 3.
```

**Substituir por:**

```
- **F5 — Variedade procedural:** lotes 1–3 (v0.6.0–v0.8.0), piloto do esqueleto (v0.9.0, roteiro 1–6 ok [relatado pelo dono, 2026-11-17]) e lote 4 Celta + Islâmico (v0.10.0) entregues — placar `formas>1: 52/53`, **`silhueta>=25%: 35/53`** (v0.13.0, com o Minimal e o Orgânico). Roteiro do lote 4 1–7 ok [relatado pelo dono, 2026-11-18]. **O dono ainda vê repetição:** «em 10 cliques eu vi a mesma coisa umas 2-3 vezes» [relatado pelo dono, 2026-11-18] — medido: a maioria dos tipos tem 1–17 «caras» de silhueta em 200 seeds, e rever uma cara em 10 cliques acontece em ~100% das sessões (só `botanical/tree` escapa: 200 caras, 20%). Desde v0.11.0, R e Surprise evitam repetir as últimas 10 imagens (DEC-022); o que sobra de repetição é falta de caras — 19 tipos têm uma só (análise 261119). Roteiro da anti-repetição 1–9 ok [relatado pelo dono, 2026-11-19]. Frente A concluída: Minimal (v0.12.0, roteiro 1–9 ok) e Orgânico (v0.13.0) com esqueleto (DEC-023, DEC-024). Próximo na F5: o esqueleto nos 18 tipos dos lotes 2 e 3 que seguem abaixo de 25%.
```

## Edição 11 — `meta/STATUS.md` · quebrado: placar de v0.13.0

**Âncora**:

```
- **O seed ainda não muda a forma em 6 dos 53 tipos (Orgânico), e só muda a SILHUETA em 28** (placar `npm run seeds` em v0.12.0: formas>1 47/53, silhueta>=25% 28/53). Nos outros, Surprise, New seed e «Like this» variam detalhe dentro do mesmo contorno ou só o que os sliders variam. Tratado pela F5.
```

**Substituir por:**

```
- **O seed só muda a SILHUETA em 35 dos 53 tipos** (placar `npm run seeds` em v0.13.0: formas>1 52/53, silhueta>=25% 35/53). Abaixo de 25%: os 18 tipos dos lotes 2 e 3 — artdeco corner/divider/frame/ornament, baroque cartouche/divider/frame/medallion, geometric divider/frame/star/tessellation, victorian cartouche/divider/flourish/frame/medallion/wreath. Nos outros, Surprise, New seed e «Like this» variam detalhe dentro do mesmo contorno ou só o que os sliders variam. Tratado pela F5.
```

## Edição 12 — `meta/STATUS.md` · última conversa: 2026-11-21

**Âncora**:

```
**2026-11-20** - WO 0016 conferida (`a4ee367`). Frente A escolhida pelo dono [relatado pelo dono, 2026-11-20], dividida em 5a (Minimal) e 5b (Organico). WO 0017: v0.12.0, Minimal com esqueleto (DEC-023), `silhueta>=25%` 28/53. Proximo: roteiro do dono do Minimal; depois lote 5b.
```

**Substituir por:**

```
**2026-11-20** - WO 0016 conferida (`a4ee367`). Frente A escolhida pelo dono [relatado pelo dono, 2026-11-20], dividida em 5a (Minimal) e 5b (Organico). WO 0017: v0.12.0, Minimal com esqueleto (DEC-023), `silhueta>=25%` 28/53. Proximo: roteiro do dono do Minimal; depois lote 5b.

**2026-11-21** - WO 0017 conferida (`f3c187e`); roteiro do Minimal 1-9 ok [relatado pelo dono, 2026-11-21]. WO 0018: v0.13.0, Organico com esqueleto (DEC-024), `silhueta>=25%` 35/53; frente A concluida. Proximo: roteiro do dono do Organico; depois o esqueleto nos 18 tipos dos lotes 2 e 3, o merge do kit v1.151.0 ou a F4/B.
```

## Edição 13 — `meta/ROADMAP.md` · F5: lote 5b feito

**Âncora**:

```
- [ ] Lote 5b — Orgânico com esqueleto: `spiral`, `flower`, `mandala`, `phyllotaxis` parados; `leaf`, `branch`, `wave`, `flow` variam por ruído, sem esqueleto.
```

**Substituir por:**

```
- [x] Lote 5b — Orgânico com esqueleto semeado nos 8 tipos (`mandala` com gerador próprio). v0.13.0, DEC-024, `specs/261121-esqueleto-organico.md`. Placar: silhueta>=25% 28/53 → 35/53.
```

## Edição 14 — `meta/CHANGELOG.md` · entrada 0.13.0

**Âncora**:

```
## [Não lançado]
*(vazio)*
```

**Substituir por:**

```
## [Não lançado]
*(vazio)*

---

## [0.13.0] — {DATA}
### Alterado
- **Orgânico com variedade de verdade** (F5, lote 5b, com esqueleto semeado por cima do ruído): folhas (radial, única com nervuras, par no caule, ramo, leque), espiral (disco, náutilo com septos, báculo de samambaia, voluta dupla, trio), galho (ereto, inclinado, chorão, coral, trepadeira; pontas com bolinhas ou folhinhas), flor (corola, dobrada, no caule, tulipa, ramalhete; quatro formatos de pétala), mandala (contorno, inteira ou meia, motivo por anel), filotaxia (disco, anel, girassol, oval, setor, par de cabeças), ondas (horizontal, vertical, diagonal; página, faixa ou metade) e flow field (disco, quadrado, oval, faixa, anel; três escalas de campo).
- **`organic/mandala` com gerador próprio** (`genOrganicMandala`); até v0.12.0 era a mandala geométrica com 8 eixos. A `genMandala` não muda para o Geométrico.
- Placar `npm run seeds`: formas>1 47/53 → 52/53, silhueta>=25% 28/53 → 35/53. Linha de base do `npm run regress` regravada para as 48 chaves `organic/*`; os outros estilos não mudam.
```

## Edição 15 — `meta/DECISIONS.md` · DEC-024 no fim

**Âncora**:

```
- Resta o Orgânico (lote 5b) e o esqueleto nos 19 tipos dos lotes 2 e 3.
```

**Substituir por:**

```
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
```

## Edição 16 — `meta/IDEAS.md` · ideia nova: primeiro número do mkRand

**Âncora**:

```
### 2026-11-19 — Régua de «mesma cara» que veja o motivo
```

**Substituir por:**

```
### 2026-11-21 — Primeiro número do `mkRand` correlacionado com seeds baixos
Na folha de contato do lote 5b, os seeds 1, 2, 3 e 6 deram a MESMA primeira escolha do `pickOne` em vários tipos (`flower` tulipa, `leaf` ramo, `spiral` voluta dupla). O R sorteia entre 1 e 999 e a anti-repetição filtra, então o usuário quase não vê; mas folha de contato com seeds 1–10 engana e o padrão do seed inicial (42) fica sujeito a isso. Remédio barato: descartar 1–2 números do PRNG no `mkRand` — muda TODAS as saídas (regress inteiro), então só junto com uma mudança que já regrave tudo. Gatilho: o dono notar que seeds vizinhos se parecem, ou um lote que regrave a linha de base inteira.

### 2026-11-19 — Régua de «mesma cara» que veja o motivo
```

## Edição 17 — `specs/261120-esqueleto-minimal.md` · spec do Minimal: roteiro ok

**Âncora**:

```
- [ ] Roteiro visual do dono.
```

**Substituir por:**

```
- [x] Roteiro visual do dono — 1–9 ok [relatado pelo dono, 2026-11-21].
```

> Na Edição do CHANGELOG, troque `{DATA}` pela saída de `date +%F`, rodado na hora.

## Edição 18 — linhas de base e build (comandos, na ordem)

1. `npm run regress | grep -c "MUDOU:"` → **48**; `npm run regress | grep "MUDOU:" | grep -vc "MUDOU: organic/"` → **0**. Chave fora de `organic/*` mudou (Geométrico!): **PARE e reporte**.
2. `npm run regress -- --update` → `linha de base gravada: 318 chaves -> scripts/regress-baseline.json`; `npm run regress; echo "rc=$?"` → `OK`, `rc=0`.
3. `npm run seeds; echo "rc=$?"` ANTES do update → `OK — nenhum tipo perdeu variedade`, `rc=0`, com 8 linhas `GANHOU: organic/…`. `PERDEU`: **PARE**.
4. `npm run seeds -- --update` → `linha de base gravada: 53 tipos · formas>1: 52/53 · distintos>1: 53/53 · silhueta>=25%: 35/53`. Menos que 35: **PARE**.
5. `npm run seeds | grep "^organic/" | awk '$4 >= 25' | wc -l` → **8**; `npm run seeds; echo "rc=$?"` → `OK`, `rc=0`.
6. `npm run build` → `✓ dist/vectorforge.html gerado` (protótipo: 124.3 KB); `grep -c "//__SCRIPT__" dist/vectorforge.html` → **0**.
7. Sondas de UI: `cd ../261112-sonda-ui && node behave.cjs ../vectorforge/dist/vectorforge.html | grep -c "^OK" && node organico.mjs ../vectorforge/dist/vectorforge.html; cd ../vectorforge` → **18** e `renders 32 · vazios 0 · erros de JS 0 []`.
   - **Pergunta que NÃO responde:** a aparência — é o roteiro do dono.

---

## Fora de escopo

O esqueleto nos 18 tipos dos lotes 2 e 3; a `genMandala`; descartar números do `mkRand` (IDEAS, muda tudo).

## Armadilhas desta WO

- **A `genMandala` não pode mudar:** o Geométrico (`geometric/mandala`, `vary = true`), o fallback do dispatcher e o Text→Form vazio a usam. O passo 1 confere: 0 chaves fora de `organic/*`.
- **As 7 funções antigas mantêm nome e assinatura** — por isso o dispatcher muda só no `mandala`. Não «arrume» as outras entradas.
- **`genPhyllotaxis` com envelope oval** escreve `transform="rotate(…)"` nos anéis-guia (`<ellipse>`); a régua de silhueta não lê `rotate` (só `translate`/`scale` em `<g>`) — é só aproximação da medida, não defeito do desenho.
- **`grep -c` conta LINHAS.**

---

## Depois de aplicar — conferência antes do commit

- [ ] `git status --short` → ` M` em `dist/vectorforge.html`, `meta/CHANGELOG.md`, `meta/CONTEXT.md`, `meta/DECISIONS.md`, `meta/IDEAS.md`, `meta/ROADMAP.md`, `meta/STATUS.md`, `package-lock.json`, `package.json`, `scripts/regress-baseline.json`, `scripts/seeds-baseline.json`, `specs/261120-esqueleto-minimal.md`, `src/core/generate.js`, `src/generators/organic.js` (**14 `M`**) e `??` em `logs/2026-11-21.md`, `meta/workorders/261121-wo0018-esqueleto-organico.md`, `specs/261121-esqueleto-organico.md` (**3 `??`**).
- [ ] `git diff --stat -- scripts/regress-baseline.json` → `48 insertions(+), 48 deletions(-)`; `git diff --stat -- scripts/seeds-baseline.json` → `8 insertions(+), 8 deletions(-)`.
- [ ] `grep -c "^export function" src/generators/organic.js` → **8**; `grep -c "genMandala(cx, cy, sz, 8, layers" src/core/generate.js` → **0**.
- [ ] `grep -c '"version": "0.13.0",' package.json package-lock.json` → `package.json:1`, `package-lock.json:2`; `grep -c "^## \[0.13.0\] — 20" meta/CHANGELOG.md` → **1**; `grep -c "{DATA}" meta/CHANGELOG.md` → **0**; `grep -c "^## DEC-024 " meta/DECISIONS.md` → **1**; `grep -c "^\*\*\[0.13.0\]\*\* —" meta/STATUS.md` → **1**; `grep -c "^- \[x\] Lote 5b — Orgânico" meta/ROADMAP.md` → **1**; `grep -c "Roteiro do dono pendente" meta/STATUS.md` → **1** (o do Orgânico).

## Relatório de aplicação *(quem aplica preenche ao terminar)*

O que foi feito · desvios · saída CRUA: contagens do regress (Edição 0.3 e passo 1), `seeds --update`, as 8 linhas `^organic/` do `npm run seeds`, tamanho do build e as duas sondas · arquivos tocados · commit e push.

## Commit — blocos separados, mensagem SEM acento

```
git add dist/vectorforge.html meta/CHANGELOG.md meta/CONTEXT.md meta/DECISIONS.md meta/IDEAS.md meta/ROADMAP.md meta/STATUS.md package-lock.json package.json scripts/regress-baseline.json scripts/seeds-baseline.json specs/261120-esqueleto-minimal.md src/core/generate.js src/generators/organic.js logs/2026-11-21.md meta/workorders/261121-wo0018-esqueleto-organico.md specs/261121-esqueleto-organico.md
```

```
git commit -m "feat(organic): esqueleto semeado nos 8 tipos" -m "Folhas, espiral, galho, flor, filotaxia, ondas e flow field sorteiam arranjo, habito, envelope e orientacao por cima do ruido; mandala organica com gerador proprio. silhueta>=25% de 28/53 para 35/53; regress regravado para as 48 chaves organic/*. Registra o roteiro do Minimal 1-9 ok. Versao 0.13.0. Ver DEC-024 e WO 0018."
```

```
git push
```

*Gerado pelo Kit de Contexto Universal v1.135.0 — 2026-11-11 — esta linha e do KIT: nao funda, substitua pela do pacote mais recente.*
