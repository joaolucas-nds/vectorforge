# WO 0022 — F5, lote B1: Art Deco e Geométrico com esqueleto semeado (v0.14.0)

> **Por que WO:** passo que o chat não roda no Windows — o build, o `npm run regress` e o `npm run seeds` com o toolchain do dono, e as duas linhas de base e o `dist` que eles GERAM.
> **Forma:** conferencia · **Tipo:** codigo
> **Config sugerida:** Opus · `/effort medium`.
> **Âncoras lidas em:** HEAD `1be0b14` («docs: fecha o merge do kit v1.170.0 e corrige o registro do feedback ao kit»), com `GIT_OPTIONAL_LOCKS=0 git log -3 --oneline` em 2026-12-01; `git status --short` de partida: vazio (árvore limpa), antes de o chat gravar.
> **Verificado pelo chat:** numa cópia do HEAD com os arquivos da pasta por cima (VM Linux, Node 22): `npm run regress` REPROVADO com 46 `MUDOU:`, todas em artdeco/corner · artdeco/divider · artdeco/frame · artdeco/ornament · geometric/divider · geometric/frame · geometric/star · geometric/tessellation; `npm run regress -- --update` e o regress volta a «OK — nenhuma chave antiga mudou»; `npm run seeds` «OK — nenhum tipo perdeu variedade», 8 linhas `GANHOU` (os 8 tipos) e `silhueta>=25%` 43/53; `npm run seeds -- --update`; `npm run build` 128.7 KB; `grep -c "//__SCRIPT__" dist/vectorforge.html` = 0; sonda de UI (`../261112-sonda-ui/behave.cjs`) 18/18 OK; sonda do lote (`../261112-sonda-ui/b1.mjs`) 32 renders, 0 vazios, 0 erros de JS. Folhas de contato olhadas: `../261201-lote-b1-*.png`.
> **Aprovação do dono:** «Bloco colado; siga para o lote B1 (Art Deco + Geométrico).» (2026-12-01); a frente B foi escolhida por ele em 2026-11-23.
> **Próximo comando:** nenhum — **não rode `/wrap` depois.** O roteiro visual do dono vem no chat.

## Inventario

11 arquivos gravados pelo chat (10 modificados, 1 novo), mais esta WO.

| Arquivo | O que muda | + / − | EOL | sha1sum |
|---|---|---|---|---|
| `logs/2026-12-01.md` | lote B1 no log do dia | 7 / 4 | lf | `89a803c5038dff38b0b7368adbef9d676e71bf54` |
| `meta/CHANGELOG.md` | [0.14.0] (o B1 e os dois itens do kit que estavam em «Não lançado») | 7 / 0 | lf | `dc83ad3929121d1ee14e222bf524254a3b97a81f` |
| `meta/CONTEXT.md` | inventário de geradores: artdeco e geometric | 2 / 2 | lf | `57dae8ce288ca494bbed8394d4c523b819aaabce` |
| `meta/DECISIONS.md` | DEC-027 | 22 / 0 | lf | `945e30e0b139ba909fdb345952f28d6879a9fac3` |
| `meta/ROADMAP.md` | F5: lote B1 entregue | 1 / 1 | lf | `97d5bdcc12e038c4746c7e6db8d4cd435ef5ee54` |
| `meta/STATUS.md` | v0.14.0, funcionando, F5, quebrado (43/53), última conversa | 6 / 3 | lf | `3b072d5822987979f0634c97a9c958aa00490740` |
| `package.json` | 0.13.0 → 0.14.0 | 1 / 1 | lf | `d59f527b502b5b46bf32753be9082af6fda3f174` |
| `specs/261201-esqueleto-b1.md` | novo | 23 / 0 | lf | `4492d45d2d4613efee16e28ba19b54b33c8061be` |
| `src/generators/artdeco.js` | canto (arranjo), moldura (caixa × parte, só com vary), ornamento (escala × proporção) | 72 / 37 | lf | `752bccb200cc4b87d815ba3d6cba935312006de9` |
| `src/generators/generic.js` | genDivider: linha-base por ramo + esqueleto no artdeco e no geo; genPattern: esqueleto no geo | 37 / 9 | lf | `1c8e9b4d6fd2e3b3320d1343d4d0c3930e784a4a` |
| `src/generators/geometric.js` | moldura (caixa × parte + geoRingFrame), estrela (arranjo × escala) | 99 / 20 | lf | `4a1470ff3653e8fd35f7cff4b8b4f38e9f933976` |

**Gerados por você (passo 4), não pelo chat** — o sha1 abaixo saiu da simulação do chat em Linux e é **deduzido para o Windows: relate o cru, não pare** se diferir; o critério que manda parar é o das conferências do passo 4.

| Arquivo | Como nasce | sha1 na simulação do chat |
|---|---|---|
| `scripts/regress-baseline.json` | `npm run regress -- --update` (46 linhas mudam) | `aa7e290cd2d152c77e1135e2f1a9ea26f2685f91` |
| `scripts/seeds-baseline.json` | `npm run seeds -- --update` (8 linhas mudam) | `39d07a215a47609008b429d09e19809ee318737e` |
| `dist/vectorforge.html` | `npm run build` | `7bc2c04849564d50a5132a3dbd0ebbbb7769c492` |

## Passos

1. `git pull --ff-only`; HEAD = `1be0b14`. Diferente: PARE.
2. `git status --short` = exatamente o inventário (10 ` M` e `?? specs/261201-esqueleto-b1.md`) mais `?? meta/workorders/261201-wo0022-esqueleto-b1.md`. Faltou ou sobrou: PARE.
3. `sha1sum` e `git diff --numstat` = o inventário; o arquivo novo por `wc -l` (23); o fim de linha por `git ls-files --eol`, nunca por `grep` de CR. Diferente: PARE.
4. Leia o diff inteiro, sem cortar linha. Depois, nesta ordem, colando a saída crua no relatório:
   - `npm run regress` → **REPROVADO** com exatamente **46** linhas `MUDOU:` (conte com `npm run regress 2>&1 | grep -c "MUDOU:"`), todas com prefixo de um dos 8 tipos acima (`npm run regress 2>&1 | grep "MUDOU:" | grep -v -E "artdeco/(corner|divider|frame|ornament)|geometric/(divider|frame|star|tessellation)" | wc -l` → **0**), `sumiram: 0`, `nao-deterministicas: 0`. Outro número: PARE.
   - `npm run regress -- --update`, e de novo `npm run regress` → «OK — nenhuma chave antiga mudou».
   - `npm run seeds` → «OK — nenhum tipo perdeu variedade», `silhueta>=25%` **43/53**, 8 linhas `GANHOU`. Algum `PERDEU` ou outro placar: PARE.
   - `npm run seeds -- --update`.
   - `npm run build`, e `grep -c "//__SCRIPT__" dist/vectorforge.html` → **0**.
5. `git add` só dos caminhos do inventário, dos 3 gerados e desta WO (o comando abaixo); `git diff --cached --stat` conferido caminho a caminho contra o inventário mais os gerados ANTES do commit (no Windows, o `add` com a caixa errada não acusa); commit; push; `git status -sb` sem «ahead»; relatório.
6. Para devolver o fim de linha, nunca o checkout do git: converta por script e confira o `sha1sum` contra `git show :<arquivo>`.

**Passo do Code que o dono não vê — o `dist` abre sem erro.** **Quem roda:** quem aplica, só se o ambiente tiver navegador headless; senão, diga que não rodou. **Chega no ramo?** `generateContent()` em `src/core/generate.js` despacha `artdeco/frame` para `genADFrame(…, true)` e `geometric/star` para `genGeoStar` — os dois mudaram. **Pergunta que NÃO responde:** «presta?» — a aparência é o roteiro do dono, no chat.

## Commit

````
git add dist/vectorforge.html logs/2026-12-01.md meta/CHANGELOG.md meta/CONTEXT.md meta/DECISIONS.md meta/ROADMAP.md meta/STATUS.md meta/workorders/261201-wo0022-esqueleto-b1.md package.json scripts/regress-baseline.json scripts/seeds-baseline.json specs/261201-esqueleto-b1.md src/generators/artdeco.js src/generators/generic.js src/generators/geometric.js
````

````
git commit -m "feat(f5): esqueleto semeado no Art Deco e no Geometrico (lote B1, WO 0022)" -m "Canto, divisores, molduras, ornamento, estrela e tesselacao sorteiam o esqueleto; silhueta>=25% 35/53 -> 43/53; regress: 46 chaves so do lote. DEC-027, v0.14.0."
````

````
git push
````

## Relatório de aplicação *(quem aplica preenche ao terminar)*

O que foi conferido, passo a passo · saída crua (número + comando) · os sha1 dos 3 gerados · o que fugiu do texto · arquivos · commit e push (com `git status -sb` sem «ahead»).
