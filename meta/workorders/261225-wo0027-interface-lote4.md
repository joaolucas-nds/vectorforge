# WO 0027 — F4/B, lote 4: celular (v0.19.0)

> **Por que WO:** passo que o chat não roda no Windows — build, regress, seeds e ui com o toolchain do dono, e o `dist` que o build GERA.
> **Forma:** conferencia · **Tipo:** codigo
> **Config sugerida:** Sonnet · `/effort medium`.
> **Âncoras lidas em:** HEAD `e82f80f` («feat(f4): link do desenho, favoritos, avisos e paleta aleatoria (lote 3, WO 0026)»), com `GIT_OPTIONAL_LOCKS=0 git log -3` em 2026-12-25; `git status --short` de partida: vazio, antes de o chat gravar.
> **Verificado pelo chat:** no ambiente do chat (Linux, Node 22), em instalação limpa: build 179.5 KB; regress «OK — nenhuma chave antiga mudou»; seeds «OK — nenhum tipo perdeu variedade»; ui 137/137. Prova de vida: o `dist` da v0.18.0 reprova em 15 conferências. Em Chrome com toque emulado: nove tamanhos de tela, risco com o dedo, giro; computador idêntico à v0.18.0, pixel a pixel, em cinco tamanhos.
> **Aprovação do dono:** «WO 0026 aplicada no commit roteiro 1–10 ok, siga para o lote 4» (2026-12-25).
> **Próximo comando:** nenhum — **não rode `/wrap` depois.** O roteiro visual do dono vem no chat.
> **Não edite `.claude/` nem o `CLAUDE.md`.**

## Inventario

23 arquivos gravados pelo chat (21 modificados, 2 novos), mais esta WO.

| Arquivo | O que muda | + / − | EOL | sha1sum |
|---|---|---|---|---|
| `README.md` | celular | 1 / 0 | lf | `499feb058c51c3f8bee1efd2d0c9f4e0a15a47f1` |
| `logs/2026-12-25.md` | novo: log do dia | 32 / 0 | lf | `6cd4a97e8af801fd25553d27d73e1ffaebb663f7` |
| `meta/CEREBRO.md` | Técnicas: passo manual com comando pronto | 1 / 0 | lf | `5a6f8678ded70dae4ec10cee5951f30b3527f705` |
| `meta/CHANGELOG.md` | [0.19.0] | 14 / 0 | lf | `61beecc63e6fbea9609bc1e7cc8aa10552343434` |
| `meta/CONTEXT.md` | estrutura; Armadilha 12 | 4 / 1 | lf | `d87cdb99c7adcfc59e84927e4735713a9e16d9ba` |
| `meta/DECISIONS.md` | DEC-032, FIX-009 | 39 / 0 | lf | `d1119b0ee80411e61cf6d7c893c33913690e9ef3` |
| `meta/GLOSSARY.md` | tela compacta | 1 / 0 | lf | `c8eb3289d92a60af01935bfee258b4fdf957e5f2` |
| `meta/ROADMAP.md` | F4/B: lote 4 | 2 / 2 | lf | `6fd7aef783d303a48fdb08e26d0fc9beeca6b221` |
| `meta/STATUS.md` | v0.19.0 | 6 / 4 | lf | `9c64bddb83fcd741d53bbb0201863c8863455b91` |
| `package-lock.json` | só a versão | 2 / 2 | lf | `7b33461487e9688660a68953d8f4540f97b1cdb8` |
| `package.json` | 0.18.0 → 0.19.0 | 1 / 1 | lf | `1a64573443889c49739c064990fc6a778d33ba1e` |
| `scripts/ui.mjs` | 137 conferências | 60 / 4 | lf | `c6c571a81d3e8d005c6a772ed7508e89c03fc071` |
| `specs/261222-interface-nova.md` | lote 4 marcado | 7 / 5 | lf | `f4ed6a4cf73567b58d704c1c27dd9d84f808a77b` |
| `src/core/compact.js` | novo: abas e seletor de modo | 27 / 0 | lf | `e36d0a3fd9a1ef27170af32d7be321097b26b0e2` |
| `src/core/explore.js` | refit; rolagem sobre controle | 12 / 3 | lf | `e5a1a041d842f93f6f26ecabeb33e9621607f61a` |
| `src/core/export.js` | resultado em aviso no celular | 12 / 5 | lf | `109f8dbe107fd69dd0d51696f20dad348f641235` |
| `src/core/favs.js` | FIX-009 | 4 / 1 | lf | `660b0c300732c2c0b2fdfa6d7a535f422f9ce46c` |
| `src/core/i18n.js` | um texto novo | 2 / 2 | lf | `3fc82866becfbb7e759cd30ea5c22a443b2b0f64` |
| `src/core/tips.js` | sem balão depois de toque | 3 / 1 | lf | `113c602358fb7c2f2b7ee5011d10c3486786de92` |
| `src/core/view.js` | eventos de ponteiro; zoom mantido | 32 / 15 | lf | `0c50cfd49cc6135e5e4453dc015a4cb6d6060f3f` |
| `src/index.html` | abas; ações agrupadas | 20 / 12 | lf | `9abba19b82def37624b8b5357cbf3e6531be3ca7` |
| `src/main.js` | selectTab e initCompact | 3 / 1 | lf | `71da2cf302a9381a63f71d856ddce27bcbc441e4` |
| `src/styles/main.css` | tela compacta e alvos de toque | 83 / 13 | lf | `6f7ec597702f4ab038a3ea8e0d20bdaf8a3aab89` |

**Gerado por você (passo 4), não pelo chat** — sha1 da simulação em Linux, **deduzido para o Windows: relate o cru, não pare** se diferir.

| Arquivo | Como nasce | sha1 na simulação do chat |
|---|---|---|
| `dist/vectorforge.html` | `npm run build` | `95d1950de7f75128b6e9d0579ff9314f218cf8d7` |

As duas linhas de base **não mudam** neste lote: não rode `--update`.

## Passos

1. `git pull --ff-only`; HEAD = `e82f80f`. Diferente: PARE.
2. `git status --short` = exatamente o inventário (21 ` M` e 2 `??`: `logs/2026-12-25.md`, `src/core/compact.js`) mais `?? meta/workorders/261225-wo0027-interface-lote4.md`. Faltou ou sobrou: PARE.
3. `sha1sum` e `git diff --numstat` = o inventário; os novos por `wc -l`; o fim de linha por `git ls-files --eol`, nunca por `grep` de CR. Diferente: PARE.
4. Leia o diff de `src/` inteiro e o `src/core/compact.js`; defeito achado vai no relatório, sem consertar. O que não ler, diga. Depois, nesta ordem, colando a saída crua:
   - `npm ci` → sem erro. Não rode `npm audit fix`.
   - `npm run regress` → «OK — nenhuma chave antiga mudou». Qualquer `MUDOU:`: PARE.
   - `npm run seeds` → «OK — nenhum tipo perdeu variedade», `silhueta>=25%` **53/53**.
   - `npm run build`, e `grep -c "//__SCRIPT__" dist/vectorforge.html` → **0**.
   - `npm run ui` → **137/137**, «OK — a interface se comporta como o esperado». Alguma linha `XX`: PARE e cole a linha; não repita até passar.
5. `git add` só dos caminhos do inventário, do `dist` e desta WO (o comando abaixo); `git diff --cached --stat` conferido caminho a caminho contra o inventário ANTES do commit; commit; push; `git status -sb` sem «ahead»; relatório.
6. Para devolver o fim de linha, nunca o checkout do git: converta por script e confira o `sha1sum` contra `git show :<arquivo>`.

**Quem roda cada conferência:** todas as do passo 4, quem aplica. **Chega no ramo?** O `npm run ui` abre o `dist/vectorforge.html` que o build acabou de gerar, por isso vem depois dele. **Pergunta que NÃO responde:** «presta?» — o jsdom não desenha; a aparência é o roteiro do dono, no chat.

## Commit

````
git add README.md dist/vectorforge.html logs/2026-12-25.md meta/CEREBRO.md meta/CHANGELOG.md meta/CONTEXT.md meta/DECISIONS.md meta/GLOSSARY.md meta/ROADMAP.md meta/STATUS.md meta/workorders/261225-wo0027-interface-lote4.md package-lock.json package.json scripts/ui.mjs specs/261222-interface-nova.md src/core/compact.js src/core/explore.js src/core/export.js src/core/favs.js src/core/i18n.js src/core/tips.js src/core/view.js src/index.html src/main.js src/styles/main.css
````

````
git commit -m "feat(f4): interface de celular com abas e toque (lote 4, WO 0027)" -m "Desenho em cima e controles em abas; alvos de 44 px; risco com o dedo; favoritos nao gravados deixam de sumir (FIX-009). Regress sem mudancas. DEC-032, v0.19.0."
````

````
git push
````

## Relatório de aplicação *(quem aplica preenche ao terminar)*

O que foi conferido, passo a passo · saída crua (número + comando) · o sha1 do `dist` · o que não foi lido · o que fugiu do texto · arquivos · commit e push (com `git status -sb` sem «ahead»).
