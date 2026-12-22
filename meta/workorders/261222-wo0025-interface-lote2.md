# WO 0025 — F4/B, lote 2: layout de desktop (v0.17.0)

> **Por que WO:** passo que o chat não roda no Windows — build, regress, seeds e ui com o toolchain do dono, e o `dist` que o build GERA.
> **Forma:** conferencia · **Tipo:** codigo
> **Config sugerida:** Sonnet · `/effort medium` (a WO 0024 foi bem assim).
> **Âncoras lidas em:** HEAD `40a3002` («feat(f4): interface em portugues com seletor EN, fundo da paleta e consertos (lote 1, WO 0024)»), com `GIT_OPTIONAL_LOCKS=0 git log -3 --oneline` em 2026-12-22; `git status --short` de partida: vazio, antes de o chat gravar.
> **Verificado pelo chat:** no ambiente do chat (Linux, Node 22), a partir de cópia com os mesmos sha1 do HEAD, em instalação limpa: build 155.7 KB; regress «OK — nenhuma chave antiga mudou»; seeds «OK — nenhum tipo perdeu variedade»; ui 78/78. Prova de vida: o `dist` da v0.16.0 reprova em 11 conferências. Em Chrome real: capturas de 1024 a 1920 px, teclado, contraste e PNG.
> **Aprovação do dono:** «WO 0024 aplicada, roteiro 1–9 ok, siga para o lote 2» (2026-12-22).
> **Próximo comando:** nenhum — **não rode `/wrap` depois.** O roteiro visual do dono vem no chat.
> **Não edite `.claude/` nem o `CLAUDE.md`:** a inclusão do `npm run ui` neles espera decisão do dono.

## Inventario

24 arquivos gravados pelo chat (22 modificados, 2 novos), mais esta WO.

| Arquivo | O que muda | + / − | EOL | sha1sum |
|---|---|---|---|---|
| `README.md` | histórico, PNG, teclado | 3 / 2 | lf | `6f668802542a97650bd1d7db6301f7afc54e7eb0` |
| `logs/2026-12-22.md` | lote 2 no log do dia | 7 / 3 | lf | `9b36a5c972f044afdbfb78fd422cca95fa36fdb6` |
| `meta/CHANGELOG.md` | [0.17.0] | 17 / 0 | lf | `cf010c3376c88ac64ee64ea4a9333f2cec102cf1` |
| `meta/CONTEXT.md` | estrutura; Armadilhas 5 e 8 | 7 / 5 | lf | `3e0c95a9b61b525c49e9ca6dab592821ce0ecca3` |
| `meta/DECISIONS.md` | DEC-030 | 26 / 0 | lf | `2f1da025effdc975158fa67d5f924b7fc2f187a1` |
| `meta/GLOSSARY.md` | Histórico | 1 / 1 | lf | `8c2377e06b71cd050353bfbbb2040d96e3716102` |
| `meta/ROADMAP.md` | F4/B: lote 2 | 1 / 1 | lf | `d805e81d079722623f8754f74cbd270f374df315` |
| `meta/STATUS.md` | v0.17.0 | 9 / 5 | lf | `f2db0951394f6728ddcb67e6ea8fa11a17a37393` |
| `package-lock.json` | só a versão | 2 / 2 | lf | `4b699f8d0ab264a41f633cd569766f6849577f74` |
| `package.json` | 0.16.0 → 0.17.0 | 1 / 1 | lf | `7ebdf23ad532e299cbaf7e8f762c073800e8119b` |
| `scripts/ui.mjs` | 78 conferências | 89 / 10 | lf | `86b100970ed8be0e980551da85a77f920dbad79a` |
| `specs/261222-interface-nova.md` | lote 2 marcado; um critério a mais no lote 3 | 13 / 10 | lf | `02ebe7481c8f69bf6ea82115a4aad756342c1cbe` |
| `src/core/explore.js` | histórico em miniaturas; seed digitável; Espaço e Tab | 97 / 14 | lf | `f44a49f32096f8e8da11cc067784cc99567a5d9b` |
| `src/core/export.js` | PNG em 1×/2×/4×; aviso de falha | 28 / 30 | lf | `aeb3d81ae21d938c8ef50097eb970a5814daf260` |
| `src/core/generate.js` | thumbSvg; barra do desenho; doGen lê seed e canvas do state | 68 / 67 | lf | `45732c65569b039f34ec3ba0de5c8993a98220e3` |
| `src/core/i18n.js` | textos do layout novo | 47 / 41 | lf | `660ceb0a60167ab642968a5f74c5d2809e9ee363` |
| `src/core/panels.js` | novo: seções e preferências | 87 / 0 | lf | `defff4070f60270ccc1c21839d2be33d956a1220` |
| `src/core/state.js` | sai activeVar | 1 / 2 | lf | `48f40d760e073e07ff2c54971a4e5d65e0e7b6a3` |
| `src/core/tips.js` | novo: dicas | 59 / 0 | lf | `719f58c8ff0c3a6c9a7a3dfc1828125c25c28596` |
| `src/core/ui.js` | grades em botão; foco preservado | 62 / 46 | lf | `5954b41343f44acae477431d42fcf574fb4fed85` |
| `src/core/view.js` | porcentagem do zoom; botões liga/desliga | 17 / 9 | lf | `5636d41dd2b6a334e06d6500017ea76d747f6be5` |
| `src/index.html` | layout novo | 155 / 103 | lf | `65990d85f8751953cd6c30340fc512b2ad3a2eb3` |
| `src/main.js` | início das dicas e seções | 13 / 9 | lf | `7a0963f7a2da428800f335b51d0b5181018530b8` |
| `src/styles/main.css` | layout novo | 178 / 150 | lf | `746ce5a4067b930f863ea89a24feb2c9c0357652` |

**Gerado por você (passo 4), não pelo chat** — sha1 da simulação em Linux, **deduzido para o Windows: relate o cru, não pare** se diferir.

| Arquivo | Como nasce | sha1 na simulação do chat |
|---|---|---|
| `dist/vectorforge.html` | `npm run build` | `f64110a9ccb277b8be8aa384ad0d0688d89c2141` |

As duas linhas de base **não mudam** neste lote: não rode `--update`.

## Passos

1. `git pull --ff-only`; HEAD = `40a3002`. Diferente: PARE.
2. `git status --short` = exatamente o inventário (22 ` M` e 2 `??`: `src/core/panels.js`, `src/core/tips.js`) mais `?? meta/workorders/261222-wo0025-interface-lote2.md`. Faltou ou sobrou: PARE.
3. `sha1sum` e `git diff --numstat` = o inventário; os novos por `wc -l`; o fim de linha por `git ls-files --eol`, nunca por `grep` de CR. Diferente: PARE.
4. Leia o diff inteiro, sem cortar linha. Depois, nesta ordem, colando a saída crua no relatório:
   - `npm ci` → sem erro. As dependências não mudaram; os avisos do `npm audit` já foram avaliados pelo chat (só desenvolvimento): não rode `npm audit fix`.
   - `npm run regress` → «OK — nenhuma chave antiga mudou». Qualquer `MUDOU:`: PARE.
   - `npm run seeds` → «OK — nenhum tipo perdeu variedade», `silhueta>=25%` **53/53**.
   - `npm run build`, e `grep -c "//__SCRIPT__" dist/vectorforge.html` → **0**.
   - `npm run ui` → **78/78**, «OK — a interface se comporta como o esperado» (uns 20 s). Alguma linha `XX`: rode uma segunda vez e cole as duas saídas; se repetir, PARE.
5. `git add` só dos caminhos do inventário, do `dist` e desta WO (o comando abaixo); `git diff --cached --stat` conferido caminho a caminho contra o inventário ANTES do commit; commit; push; `git status -sb` sem «ahead»; relatório.
6. Para devolver o fim de linha, nunca o checkout do git: converta por script e confira o `sha1sum` contra `git show :<arquivo>`.

**Quem roda cada conferência:** todas as do passo 4, quem aplica. **Chega no ramo?** O `npm run ui` abre o `dist/vectorforge.html` que o build acabou de gerar, por isso vem depois dele. **Pergunta que NÃO responde:** «presta?» — o jsdom não desenha; a aparência é o roteiro do dono, no chat.

## Commit

````
git add README.md dist/vectorforge.html logs/2026-12-22.md meta/CHANGELOG.md meta/CONTEXT.md meta/DECISIONS.md meta/GLOSSARY.md meta/ROADMAP.md meta/STATUS.md meta/workorders/261222-wo0025-interface-lote2.md package-lock.json package.json scripts/ui.mjs specs/261222-interface-nova.md src/core/explore.js src/core/export.js src/core/generate.js src/core/i18n.js src/core/panels.js src/core/state.js src/core/tips.js src/core/ui.js src/core/view.js src/index.html src/main.js src/styles/main.css
````

````
git commit -m "feat(f4): layout novo de desktop (lote 2, WO 0025)" -m "Secoes recolhiveis com resumo, historico em miniaturas, seed digitavel, PNG em 1x/2x/4x, dicas e uso por teclado. Regress sem mudancas. DEC-030, v0.17.0."
````

````
git push
````

## Relatório de aplicação *(quem aplica preenche ao terminar)*

O que foi conferido, passo a passo · saída crua (número + comando) · o sha1 do `dist` · o que fugiu do texto · arquivos · commit e push (com `git status -sb` sem «ahead»).
