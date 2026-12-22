# WO 0024 — F4/B, lote 1: interface em português com seletor EN, fundo da paleta e consertos (v0.16.0)

> **Por que WO:** passo que o chat não roda no Windows — `npm ci` com dependência nova, build, regress, seeds e o `npm run ui` com o toolchain do dono, e o `dist` que o build GERA.
> **Forma:** conferencia · **Tipo:** codigo
> **Config sugerida:** Opus · `/effort medium`.
> **Âncoras lidas em:** HEAD `9aed569` («docs: spec da interface nova (F4/B) em quatro lotes»), com `GIT_OPTIONAL_LOCKS=0 git log -3 --oneline` em 2026-12-22; `git status --short` de partida: vazio, antes de o chat gravar.
> **Verificado pelo chat:** no ambiente do chat (Linux, Node 22), em cópia conferida contra o HEAD por `git hash-object`, com instalação limpa (`npm ci`): `npm run build` 142.7 KB; `npm run regress` «OK — nenhuma chave antiga mudou»; `npm run seeds` «OK — nenhum tipo perdeu variedade», 0 `GANHOU`; `npm run ui` 45/45. Prova de vida: o `dist` da v0.15.0 reprova em 16 conferências. Capturas em Chrome real, em PT e EN.
> **Aprovação do dono:** «Sim às três recomendações, roteiro C ok, comece o lote 1» (2026-12-22).
> **Próximo comando:** nenhum — **não rode `/wrap` depois.** O roteiro visual do dono vem no chat.
> **Permissão:** `npm run ui` NÃO está no `allow` de `.claude/settings.json`; o dono aprova quando o Code pedir. Não edite `.claude/` nem o `CLAUDE.md`: isso espera decisão do dono.

## Inventario

27 arquivos gravados pelo chat (25 modificados, 2 novos), mais esta WO.

| Arquivo | O que muda | + / − | EOL | sha1sum |
|---|---|---|---|---|
| `README.md` | recursos, comandos e estrutura | 12 / 9 | lf | `4b5640ba8275f65c9423f1ffabe4bca1bddc09a7` |
| `logs/2026-12-22.md` | lote 1 no log do dia | 12 / 5 | lf | `ff3a267683d7656327f0ad312e270407a5c7075c` |
| `meta/CEREBRO.md` | Técnicas: `npm run ui` | 2 / 1 | lf | `de9aac5d7e1ac78c8a858173fabf06d63a4f7c4f` |
| `meta/CHANGELOG.md` | [0.16.0], com o item do kit que estava em «Não lançado» | 15 / 0 | lf | `9acf9af656194428b36eed469e6d9e36f74e35c7` |
| `meta/CONTEXT.md` | rede, estrutura, Armadilha 8 | 8 / 6 | lf | `7e6fc2efaeace4e75723f2b349695eaddba34d53` |
| `meta/DECISIONS.md` | DEC-029, FIX-005, FIX-006, FIX-007 | 52 / 0 | lf | `1bd4a4356c4014b5feee8fb0648c5b8e931ffaca` |
| `meta/GLOSSARY.md` | três termos | 3 / 0 | lf | `16f52bb46c52d5ebed21e5a96ff02a118d328e54` |
| `meta/IDEAS.md` | sonda de interface concluída; queixa de repetição encerrada | 2 / 3 | lf | `6bad5d2fc639ccdb1b404315744697e6e11bca86` |
| `meta/ROADMAP.md` | F4/B: lote 1 | 1 / 1 | lf | `6ce2368590b4a1a2ee0c6c802eeb120d81cd8e43` |
| `meta/STATUS.md` | v0.16.0 | 8 / 8 | lf | `3077665878ab30ec77b8b16c3ea63803082a6f87` |
| `package-lock.json` | jsdom e dependências; versão | 534 / 3 | lf | `dd832c5855068b05d52c33e8748b5f4dbd4c24a4` |
| `package.json` | 0.15.0 → 0.16.0; script `ui`; jsdom | 5 / 3 | lf | `2293da6686c052444fefa1e9a88ba380d80f126d` |
| `scripts/ui.mjs` | novo: instrumento da interface | 223 / 0 | lf | `bc5eb6fe9622d82fe3c19fa8db15e44ae3ba7009` |
| `specs/261222-interface-nova.md` | aprovada; lote 1 marcado | 12 / 8 | lf | `959f4ef4fac0de76da08bf27c079d62c089ae6f1` |
| `src/core/explore.js` | snapshot com canvas; textos do dicionário | 13 / 6 | lf | `1ef3738db1a2156e9c787c5b44d0b164334ca6ed` |
| `src/core/export.js` | SVG e PNG no tamanho do canvas (FIX-006) | 12 / 5 | lf | `1e5250b4a9208e110d979158289d9964bab96cce` |
| `src/core/generate.js` | renderSnapshot, miniaturas, status (FIX-005, FIX-007) | 57 / 25 | lf | `7759b93c247e6a870093f422de95a72a14fb1a62` |
| `src/core/i18n.js` | novo: dicionário PT/EN | 162 / 0 | lf | `0c5c6ca9771e40b5c31120b92c348e89d77ef289` |
| `src/core/state.js` | fundo; nomes saem para o dicionário | 27 / 18 | lf | `d0ce520d82eb7f160c38ed3aa09c1cdb0255dd91` |
| `src/core/ui.js` | textos do dicionário; faixa do canvas | 20 / 10 | lf | `34230aa2d299f3e9f170b336a61b0a51d30ef4e1` |
| `src/core/utils.js` | escapeXml | 3 / 0 | lf | `f39e664272c4b62cedd3d4c26873fd113ceb6d9a` |
| `src/core/view.js` | botão de fundo em três estados | 19 / 9 | lf | `d63acb488e0a89876f6da643e02ae8c34b18b5d7` |
| `src/generators/generic.js` | genTextShape e fundo do pixel art | 24 / 10 | lf | `41d51b9fe6008036c30a2bdda61bf3a9941aa43f` |
| `src/generators/minimal.js` | escape do texto | 2 / 2 | lf | `8211be1cd2767ecd53bf4948ff71230743d74670` |
| `src/index.html` | chaves no lugar dos rótulos; seletor de idioma | 41 / 39 | lf | `d3c703db81be7d860c380cd19ad7a98772f09e94` |
| `src/main.js` | início do idioma; setLang em window | 15 / 5 | lf | `b3dc9a4b80d0934ec440d32ae482fece1b3abd08` |
| `src/styles/main.css` | seletor de idioma; sliders não cortam o cadeado | 6 / 2 | lf | `dc5ab035095fddd2349309bfa5d0492d16159f21` |

**Gerado por você (passo 4), não pelo chat** — sha1 da simulação em Linux, **deduzido para o Windows: relate o cru, não pare** se diferir.

| Arquivo | Como nasce | sha1 na simulação do chat |
|---|---|---|
| `dist/vectorforge.html` | `npm run build` | `ffcef31deae5fc4180a2d0fc36e1ff0dea41585a` |

As duas linhas de base (`scripts/regress-baseline.json`, `scripts/seeds-baseline.json`) **não mudam** neste lote: não rode `--update`.

## Passos

1. `git pull --ff-only`; HEAD = `9aed569`. Diferente: PARE.
2. `git status --short` = exatamente o inventário (25 ` M` e 2 `??`: `scripts/ui.mjs`, `src/core/i18n.js`) mais `?? meta/workorders/261222-wo0024-interface-lote1.md`. Faltou ou sobrou: PARE.
3. `sha1sum` e `git diff --numstat` = o inventário; os novos por `wc -l`; o fim de linha por `git ls-files --eol`, nunca por `grep` de CR. Diferente: PARE.
4. Leia o diff inteiro, sem cortar linha (o do `package-lock.json` pode ser lido por alto: só entram pacotes do `jsdom`, todos de `registry.npmjs.org`). Depois, nesta ordem, colando a saída crua no relatório:
   - `npm ci` → sem erro. Aviso de pacote descontinuado (`whatwg-encoding`) é esperado. Se `git status` mostrar o `package-lock.json` mudado de novo: PARE.
   - `npm run regress` → «OK — nenhuma chave antiga mudou». Qualquer `MUDOU:`: PARE.
   - `npm run seeds` → «OK — nenhum tipo perdeu variedade», `silhueta>=25%` **53/53**.
   - `npm run build`, e `grep -c "//__SCRIPT__" dist/vectorforge.html` → **0**.
   - `npm run ui` → «OK — a interface se comporta como o esperado», **45/45** (leva uns 15 s). Alguma linha `XX`: PARE e cole a linha.
5. `git add` só dos caminhos do inventário, do `dist` e desta WO (o comando abaixo); `git diff --cached --stat` conferido caminho a caminho contra o inventário ANTES do commit; commit; push; `git status -sb` sem «ahead»; relatório.
6. Para devolver o fim de linha, nunca o checkout do git: converta por script e confira o `sha1sum` contra `git show :<arquivo>`.

**Quem roda cada conferência:** todas as do passo 4, quem aplica. **Chega no ramo?** O `npm run ui` abre o `dist/vectorforge.html` que o build acabou de gerar, por isso vem depois dele. **Pergunta que NÃO responde:** «presta?» — jsdom não desenha; aparência, corte na tela e o PNG são o roteiro do dono, no chat.

## Commit

````
git add README.md dist/vectorforge.html logs/2026-12-22.md meta/CEREBRO.md meta/CHANGELOG.md meta/CONTEXT.md meta/DECISIONS.md meta/GLOSSARY.md meta/IDEAS.md meta/ROADMAP.md meta/STATUS.md meta/workorders/261222-wo0024-interface-lote1.md package-lock.json package.json scripts/ui.mjs specs/261222-interface-nova.md src/core/explore.js src/core/export.js src/core/generate.js src/core/i18n.js src/core/state.js src/core/ui.js src/core/utils.js src/core/view.js src/generators/generic.js src/generators/minimal.js src/index.html src/main.js src/styles/main.css
````

````
git commit -m "feat(f4): interface em portugues com seletor EN, fundo da paleta e consertos (lote 1, WO 0024)" -m "Dicionario PT/EN, desfazer com canvas, npm run ui; PNG cortado (FIX-006), Texto para Forma (FIX-005) e miniaturas (FIX-007). Regress sem mudancas. DEC-029, v0.16.0."
````

````
git push
````

## Relatório de aplicação *(quem aplica preenche ao terminar)*

O que foi conferido, passo a passo · saída crua (número + comando) · o sha1 do `dist` · o que fugiu do texto · arquivos · commit e push (com `git status -sb` sem «ahead»).
