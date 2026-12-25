# WO 0026 — F4/B, lote 3: link do desenho, favoritos, avisos e paleta aleatória (v0.18.0)

> **Por que WO:** passo que o chat não roda no Windows — build, regress, seeds e ui com o toolchain do dono, e o `dist` que o build GERA.
> **Forma:** conferencia · **Tipo:** codigo
> **Config sugerida:** Opus · `/effort medium` — este lote lê dados de fora (endereço e arquivo importado) e a leitura do diff é parte da rede.
> **Âncoras lidas em:** HEAD `5912657` («feat(f4): layout novo de desktop (lote 2, WO 0025)»), com `GIT_OPTIONAL_LOCKS=0 git log -3 --oneline` em 2026-12-22; `git status --short` de partida: vazio, antes de o chat gravar.
> **Verificado pelo chat:** no ambiente do chat (Linux, Node 22), a partir de cópia com os mesmos sha1 do HEAD, em instalação limpa: build 172.5 KB; regress «OK — nenhuma chave antiga mudou»; seeds «OK — nenhum tipo perdeu variedade»; ui 121/121. Prova de vida: o `dist` da v0.17.0 reprova em 15 conferências. Em Chrome real: link em outra aba, favoritos em duas abas, contraste, corte de 1024 a 1440 px.
> **Aprovação do dono:** «WO 0025 aplicada, roteiro 1–10 ok, siga para o lote 3» (2026-12-22).
> **Próximo comando:** nenhum — **não rode `/wrap` depois.** O roteiro visual do dono vem no chat.
> **Não edite `.claude/` nem o `CLAUDE.md`:** a inclusão do `npm run ui` neles espera decisão do dono.

## Inventario

36 arquivos gravados pelo chat (31 modificados, 5 novos), mais esta WO.

| Arquivo | O que muda | + / − | EOL | sha1sum |
|---|---|---|---|---|
| `README.md` | link, favoritos, paleta | 2 / 1 | lf | `7be7e30ab0586be6d57566ff16ef3fd697050f54` |
| `index.html` | redirecionamento passa a levar o # | 3 / 1 | lf | `12e959e996025d5b6f2743e820964f0443e719a8` |
| `logs/2026-12-22.md` | lote 3 no log do dia | 8 / 3 | lf | `3fcbe67fdb0daa809664d0b069024a4196e22462` |
| `meta/CEREBRO.md` | Técnicas: ART_REV e falha intermitente | 2 / 0 | lf | `a4f01bebe74eed46313566ba452fb427d000e9b9` |
| `meta/CHANGELOG.md` | [0.18.0] | 19 / 0 | lf | `0e5f6fa3c9c541e93a99f81bdcfc71fcda76d2ea` |
| `meta/CONTEXT.md` | estrutura; Armadilhas 10 e 11 | 10 / 1 | lf | `47bd6ba571be78d8e6b5525a0610a589590c3bfe` |
| `meta/DECISIONS.md` | DEC-031, FIX-008 | 37 / 0 | lf | `9aa801de1b1cd397e334b55750f2b238368bfff1` |
| `meta/GLOSSARY.md` | três termos | 3 / 0 | lf | `766ba30019a1b344548fb28963335af15f3e7345` |
| `meta/IDEAS.md` | Preset gallery concluída | 1 / 3 | lf | `ba4034fc89593ca1009e4b7c1f4fcc6a95016f82` |
| `meta/ROADMAP.md` | F4/B: lote 3; F6 perde os presets | 2 / 2 | lf | `a21844d63ad46e83127d22c5b91295589d74e141` |
| `meta/STATUS.md` | v0.18.0 | 8 / 5 | lf | `9d80d0b5cbae9438fb8e3b326409699aaebb2876` |
| `package-lock.json` | só a versão | 2 / 2 | lf | `2fc361251f4443ed51e2f7b8319cbc50759424c6` |
| `package.json` | 0.17.0 → 0.18.0 | 1 / 1 | lf | `1da2c4aabeca138adf9ad2ea8132bb08c12c0d5c` |
| `scripts/ui.mjs` | 121 conferências | 177 / 13 | lf | `241e82d946fdf67fbb04667494eddb2201c13d6f` |
| `specs/261222-interface-nova.md` | lote 3 marcado | 12 / 10 | lf | `addb1c5323621696bf2aa281d0701250e73c0eb7` |
| `src/core/explore.js` | retrato completo; ações novas | 36 / 37 | lf | `a66a4c61dcfd476f2c3a26613ece72aa8e410deb` |
| `src/core/export.js` | copiar link | 9 / 0 | lf | `89d9c4d8ee4c6f5f9ce5f9b91f54d61de63d699e` |
| `src/core/favs.js` | novo: favoritos | 137 / 0 | lf | `4a2207b10b4455f1eb5771356f1112044df2c4d7` |
| `src/core/generate.js` | drawArt, thumbSvg e paintThumb por retrato | 44 / 32 | lf | `3aca13cb0240acfa8d1b11c976c6deae0be7eb64` |
| `src/core/harmony.js` | novo: paleta aleatória | 47 / 0 | lf | `2958ae344021353ea0d3304edb7b852ffa47bcfa` |
| `src/core/i18n.js` | textos do lote | 34 / 2 | lf | `9a3aa5e4f63dee45bb03dbfb192985adc18f5f5a` |
| `src/core/inert.js` | novo: controles sem efeito | 30 / 0 | lf | `0ba42521f3299608cc08a88fe8263a19e372967c` |
| `src/core/link.js` | novo: desenho no endereço | 90 / 0 | lf | `c16d69b91a5e48c27208ac60d6ddf5fb21f6c074` |
| `src/core/panels.js` | motivos e aviso do texto | 23 / 3 | lf | `3297695c171ffbfb38cb8333ca047cc1cbcc2499` |
| `src/core/state.js` | palette, snapshot, withSnapshot, ART_REV | 57 / 5 | lf | `67f9c239a14ceba6743599f116fcbc7141c9910a` |
| `src/core/toast.js` | novo: avisos | 41 / 0 | lf | `26ddb2c67068fbd8d2fe16b6daa3ad5b269f04ba` |
| `src/core/ui.js` | amostra da paleta própria | 13 / 6 | lf | `cfc59e68c33ca6e65d9a766c1bc1a705466752aa` |
| `src/core/view.js` | fundo no histórico; rabisco sem trocar o seed | 9 / 10 | lf | `960b0a073f1b3e75037076e174591b1947d4a288` |
| `src/generators/artdeco.js` | palette() no lugar da tabela | 2 / 2 | lf | `35397d02aef98008dc503091811d4fa184514917` |
| `src/generators/generic.js` | texto e pixel art por parâmetro | 12 / 12 | lf | `e4e1d10342a856636de4254d4f8ec18c58373699` |
| `src/generators/geometric.js` | palette() no lugar da tabela | 2 / 2 | lf | `af65f6bc1f4516f091a21f2e9bf35d7e069290f8` |
| `src/generators/minimal.js` | sai o caminho de texto do glyph | 1 / 8 | lf | `8c2e25c06fda00a8f1c9dec39f03f3e2e674f1dc` |
| `src/generators/organic.js` | palette() no lugar da tabela | 7 / 7 | lf | `5732229bdb3feae35bab453a8ec688878e76bd83` |
| `src/index.html` | avisos, link, favoritos | 26 / 0 | lf | `9209eba508bd474f9e3a1873b10e928488d04795` |
| `src/main.js` | link na abertura; favoritos | 25 / 4 | lf | `e258d7e924875c5184f0788cc14ebfb5e0e9c197` |
| `src/styles/main.css` | avisos e favoritos | 24 / 1 | lf | `2df42893dd2c0222dd1a25ecfbf07b9abe3a5eec` |

**Gerado por você (passo 4), não pelo chat** — sha1 da simulação em Linux, **deduzido para o Windows: relate o cru, não pare** se diferir.

| Arquivo | Como nasce | sha1 na simulação do chat |
|---|---|---|
| `dist/vectorforge.html` | `npm run build` | `5f138e92c85612e422577ef41aa982202617a263` |

As duas linhas de base **não mudam** neste lote: não rode `--update`.

## Passos

1. `git pull --ff-only`; HEAD = `5912657`. Diferente: PARE.
2. `git status --short` = exatamente o inventário (31 ` M` e 5 `??`: `src/core/favs.js`, `src/core/harmony.js`, `src/core/inert.js`, `src/core/link.js`, `src/core/toast.js`) mais `?? meta/workorders/261222-wo0026-interface-lote3.md`. Faltou ou sobrou: PARE.
3. `sha1sum` e `git diff --numstat` = o inventário; os novos por `wc -l`; o fim de linha por `git ls-files --eol`, nunca por `grep` de CR. Diferente: PARE.
4. Leia o diff de `src/` inteiro e, por completo, os cinco módulos novos. Em `src/core/link.js` e `src/core/favs.js`, procure um valor vindo do endereço ou do arquivo que chegue ao HTML sem passar pelo `decode`; achou, PARE. O que não ler, diga no relatório. Depois, nesta ordem, colando a saída crua:
   - `npm ci` → sem erro. Não rode `npm audit fix`.
   - `npm run regress` → «OK — nenhuma chave antiga mudou». Qualquer `MUDOU:`: PARE.
   - `npm run seeds` → «OK — nenhum tipo perdeu variedade», `silhueta>=25%` **53/53**.
   - `npm run build`, e `grep -c "//__SCRIPT__" dist/vectorforge.html` → **0**.
   - `npm run ui` → **121/121**, «OK — a interface se comporta como o esperado» (uns 40 s). Alguma linha `XX`: PARE e cole a linha; não repita até passar.
5. `git add` só dos caminhos do inventário, do `dist` e desta WO (o comando abaixo); `git diff --cached --stat` conferido caminho a caminho contra o inventário ANTES do commit; commit; push; `git status -sb` sem «ahead»; relatório.
6. Para devolver o fim de linha, nunca o checkout do git: converta por script e confira o `sha1sum` contra `git show :<arquivo>`.

**Quem roda cada conferência:** todas as do passo 4, quem aplica. **Chega no ramo?** O `npm run ui` abre o `dist/vectorforge.html` que o build acabou de gerar, por isso vem depois dele. **Pergunta que NÃO responde:** «presta?» — o jsdom não desenha; a aparência é o roteiro do dono, no chat.

## Commit

````
git add README.md dist/vectorforge.html index.html logs/2026-12-22.md meta/CEREBRO.md meta/CHANGELOG.md meta/CONTEXT.md meta/DECISIONS.md meta/GLOSSARY.md meta/IDEAS.md meta/ROADMAP.md meta/STATUS.md meta/workorders/261222-wo0026-interface-lote3.md package-lock.json package.json scripts/ui.mjs specs/261222-interface-nova.md src/core/explore.js src/core/export.js src/core/favs.js src/core/generate.js src/core/harmony.js src/core/i18n.js src/core/inert.js src/core/link.js src/core/panels.js src/core/state.js src/core/toast.js src/core/ui.js src/core/view.js src/generators/artdeco.js src/generators/generic.js src/generators/geometric.js src/generators/minimal.js src/generators/organic.js src/index.html src/main.js src/styles/main.css
````

````
git commit -m "feat(f4): link do desenho, favoritos, avisos e paleta aleatoria (lote 3, WO 0026)" -m "Retrato unico para historico, link e favoritos; controles sem efeito com o motivo; link colado nao se perde (FIX-008). Regress sem mudancas. DEC-031, v0.18.0."
````

````
git push
````

## Relatório de aplicação *(quem aplica preenche ao terminar)*

O que foi conferido, passo a passo · saída crua (número + comando) · o sha1 do `dist` · o que não foi lido · o que fugiu do texto · arquivos · commit e push (com `git status -sb` sem «ahead»).
