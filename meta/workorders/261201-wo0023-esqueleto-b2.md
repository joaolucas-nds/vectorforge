# WO 0023 — F5, lote B2: Barroco e Vitoriano com esqueleto semeado (v0.15.0)

> **Por que WO:** passo que o chat não roda no Windows — o build, o `npm run regress` e o `npm run seeds` com o toolchain do dono, e as duas linhas de base e o `dist` que eles GERAM.
> **Forma:** conferencia · **Tipo:** codigo
> **Config sugerida:** Opus · `/effort medium`.
> **Âncoras lidas em:** HEAD `8ab1264` («docs: roteiro do lote B1 ok e merge do kit v1.172.0»), com `GIT_OPTIONAL_LOCKS=0 git log -3 --oneline` em 2026-12-01; `git status --short` de partida: vazio (árvore limpa), antes de o chat gravar.
> **Verificado pelo chat:** numa cópia do HEAD com os arquivos da pasta por cima (VM Linux, Node 22): `npm run regress` REPROVADO com 56 `MUDOU:`, todas em baroque/cartouche · baroque/divider · baroque/frame · baroque/medallion · victorian/cartouche · victorian/divider · victorian/flourish · victorian/frame · victorian/medallion · victorian/wreath; `npm run regress -- --update` e o regress volta a «OK — nenhuma chave antiga mudou»; `npm run seeds` «OK — nenhum tipo perdeu variedade», 10 linhas `GANHOU` e `silhueta>=25%` 53/53; `npm run seeds -- --update`; `npm run build` 132.3 KB; `grep -c "//__SCRIPT__" dist/vectorforge.html` = 0; sonda de UI (`../261112-sonda-ui/behave.cjs`) 18/18 OK; sonda do lote (`../261112-sonda-ui/b2.mjs`) 40 renders, 0 vazios, 0 erros de JS. Folhas de contato olhadas: `../261201-lote-b2-*.png`.
> **Aprovação do dono:** «Bloco colado e Instruções no painel; siga para o lote B2 (Barroco + Vitoriano)» (2026-12-01); a frente B foi escolhida por ele em 2026-11-23.
> **Próximo comando:** nenhum — **não rode `/wrap` depois.** O roteiro visual do dono vem no chat.

## Inventario

11 arquivos gravados pelo chat (10 modificados, 1 novo), mais esta WO.

| Arquivo | O que muda | + / − | EOL | sha1sum |
|---|---|---|---|---|
| `logs/2026-12-01.md` | lote B2 no log do dia | 6 / 3 | lf | `fa2e3bea4c41d843816258b4eaf8b185578c1c73` |
| `meta/CHANGELOG.md` | [0.15.0] (o B2 e o item do kit v1.172.0 que estava em «Não lançado») | 7 / 0 | lf | `07d26c494d29928a6f832faef8184d153ce7f8c6` |
| `meta/CONTEXT.md` | inventário de geradores: baroque e victorian | 2 / 2 | lf | `19967c1b74b1e4304071c04af58b078788a52d9e` |
| `meta/DECISIONS.md` | DEC-028 | 22 / 0 | lf | `c996481ead94c1c681e3a5e3824450400bedc842` |
| `meta/ROADMAP.md` | F5: lote B2 entregue | 1 / 1 | lf | `74259124f9d9b65a4da96741987aa353af3d1f58` |
| `meta/STATUS.md` | v0.15.0, funcionando, F5, quebrado (resolvido), kit, última conversa | 7 / 4 | lf | `e5ec878e0fb34571f83412b97b0840218ce2d384` |
| `package.json` | 0.14.0 → 0.15.0 | 1 / 1 | lf | `eb7134be7617012d7058582624ace5a4088e2c34` |
| `specs/261201-esqueleto-b2.md` | novo | 23 / 0 | lf | `a499a3716242c6b4e99cc4c76ab25302913df7bf` |
| `src/generators/baroque.js` | cartela (proporção × escala, nos dois estilos), moldura (caixa × parte), medalhão (oval × escala), haste: arranjo só no Vitoriano | 106 / 65 | lf | `e8a6be72d2faf9f9959636519439c8473575078e` |
| `src/generators/generic.js` | genDivider: Barroco e Vitoriano no esqueleto; linha em curva | 11 / 3 | lf | `90dbc5564ffbeb79d012aebd159f07f7e1f44e0b` |
| `src/generators/victorian.js` | medalhão (escala × montagem), moldura (caixa × parte), coroa (forma × escala × miolo) | 73 / 11 | lf | `2bc409ce089f0e9ca48ca035c1dcc43bbe1e4b9c` |

**Gerados por você (passo 4), não pelo chat** — sha1 da simulação do chat em Linux, **deduzido para o Windows: relate o cru, não pare** se diferir (no lote B1 os três bateram); o critério que manda parar é o das conferências do passo 4.

| Arquivo | Como nasce | sha1 na simulação do chat |
|---|---|---|
| `scripts/regress-baseline.json` | `npm run regress -- --update` (56 linhas mudam) | `e274da365665b5f169c83da7b548f447a45c5338` |
| `scripts/seeds-baseline.json` | `npm run seeds -- --update` (10 linhas mudam) | `4a36e6d198261a0a890baf0a57e676aa46aa1989` |
| `dist/vectorforge.html` | `npm run build` | `1fef68779f5cf3f681b5bb26f941ad91f0e28af4` |

## Passos

1. `git pull --ff-only`; HEAD = `8ab1264`. Diferente: PARE.
2. `git status --short` = exatamente o inventário (10 ` M` e `?? specs/261201-esqueleto-b2.md`) mais `?? meta/workorders/261201-wo0023-esqueleto-b2.md`. Faltou ou sobrou: PARE.
3. `sha1sum` e `git diff --numstat` = o inventário; o arquivo novo por `wc -l` (23); o fim de linha por `git ls-files --eol`, nunca por `grep` de CR. Diferente: PARE.
4. Leia o diff inteiro, sem cortar linha. Depois, nesta ordem, colando a saída crua no relatório:
   - `npm run regress` → **REPROVADO** com exatamente **56** linhas `MUDOU:` (`npm run regress 2>&1 | grep -c "MUDOU:"`), todas de um dos 10 tipos (`npm run regress 2>&1 | grep "MUDOU:" | grep -v -E "baroque/(cartouche|divider|frame|medallion)|victorian/(cartouche|divider|flourish|frame|medallion|wreath)" | wc -l` → **0**; em especial, nenhuma de `baroque/acanthus`), `sumiram: 0`, `nao-deterministicas: 0`. Outro número: PARE.
   - `npm run regress -- --update`, e de novo `npm run regress` → «OK — nenhuma chave antiga mudou».
   - `npm run seeds` → «OK — nenhum tipo perdeu variedade», `silhueta>=25%` **53/53**, 10 linhas `GANHOU`. Algum `PERDEU` ou outro placar: PARE.
   - `npm run seeds -- --update`.
   - `npm run build`, e `grep -c "//__SCRIPT__" dist/vectorforge.html` → **0**.
5. `git add` só dos caminhos do inventário, dos 3 gerados e desta WO (o comando abaixo); `git diff --cached --stat` conferido caminho a caminho contra o inventário mais os gerados ANTES do commit; commit; push; `git status -sb` sem «ahead»; relatório.
6. Para devolver o fim de linha, nunca o checkout do git: converta por script e confira o `sha1sum` contra `git show :<arquivo>`.

**Passo do Code que o dono não vê — o `dist` abre sem erro.** **Quem roda:** quem aplica, só se o ambiente tiver navegador headless; senão, diga que não rodou. **Chega no ramo?** `generateContent()` em `src/core/generate.js` despacha `victorian/flourish` para `genBQAcanthus(…, 'victorian')` e `victorian/wreath` para `genVicWreath` — os dois mudaram. **Pergunta que NÃO responde:** «presta?» — a aparência é o roteiro do dono, no chat.

## Commit

````
git add dist/vectorforge.html logs/2026-12-01.md meta/CHANGELOG.md meta/CONTEXT.md meta/DECISIONS.md meta/ROADMAP.md meta/STATUS.md meta/workorders/261201-wo0023-esqueleto-b2.md package.json scripts/regress-baseline.json scripts/seeds-baseline.json specs/261201-esqueleto-b2.md src/generators/baroque.js src/generators/generic.js src/generators/victorian.js
````

````
git commit -m "feat(f5): esqueleto semeado no Barroco e no Vitoriano (lote B2, WO 0023)" -m "Divisores, cartelas, molduras, medalhoes, flourish e coroa sorteiam o esqueleto; silhueta>=25% 43/53 -> 53/53; regress: 56 chaves so do lote. DEC-028, v0.15.0."
````

````
git push
````

## Relatório de aplicação *(quem aplica preenche ao terminar)*

O que foi conferido, passo a passo · saída crua (número + comando) · os sha1 dos 3 gerados · o que fugiu do texto · arquivos · commit e push (com `git status -sb` sem «ahead»).
