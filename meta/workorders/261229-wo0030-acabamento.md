# WO 0030 — Acabamento antes da pausa (v0.22.0)

> **Por que WO:** passo que o chat não roda no Windows — build, regress, seeds e ui com o toolchain do dono, e o `dist` GERADO.
> **Forma:** conferencia · **Tipo:** codigo
> **Config sugerida:** Sonnet · `/effort medium`.
> **Âncoras lidas em:** HEAD `445ed08` («feat(f5): estilo do traco e tremido em qualquer tipo (WO 0029)»), com `GIT_OPTIONAL_LOCKS=0 git log -4` em 2026-12-29; `git status --short` de partida: vazio, antes de o chat gravar.
> **Verificado pelo chat:** no ambiente do chat (Linux, Node 22), em cópia limpa: regress 742 chaves, 0 mudaram, 0 novas; seeds «OK — nenhum tipo perdeu variedade»; build 280.9 KB; ui 185/185. Chrome, Firefox e WebKit: 106 desenhos iguais byte a byte, sem erro.
> **Aprovação do dono:** «feche a F5 e comece o lote de acabamento»; e, em pergunta do chat, licença MIT em nome de `joaolucas-nds` e testes no GitHub (2026-12-29).
> **Próximo comando:** nenhum — **não rode `/wrap` depois.** O roteiro do dono vem no chat.
> **Não edite `.claude/` nem o `CLAUDE.md`.**

## Inventario

33 arquivos gravados pelo chat (23 modificados, 10 novos), mais esta WO; um deles, o `.github/workflows/testes.yml`, escrito pelo chat e posto no lugar pelo dono.

| Arquivo | O que muda | + / − | EOL | sha1sum |
|---|---|---|---|---|
| `.gitattributes` | novo: LF em todo texto | 4 / 0 | lf | `07c522332aebb0faf11d1ed1016502d82db1ea08` |
| `.github/workflows/testes.yml` | novo: testes no GitHub | 22 / 0 | lf | `e3a755b8233a00025b98990e68e0bc80d716601f` |
| `LICENSE` | novo: MIT | 21 / 0 | lf | `0d00c40dd8afddd2193df521e0af23d0526815e3` |
| `README.md` | navegadores, licença, estrutura | 10 / 2 | lf | `1832b20546968e1f8d2ceff6080c7907f99074cd` |
| `logs/2026-12-29.md` | novo: log do dia | 30 / 0 | lf | `49649a16062da643e7004a505bbc28e1dcc142fc` |
| `meta/CHANGELOG.md` | [0.22.0] | 15 / 0 | lf | `7a05c4d96060b10de02bdfa359deb55b2437d923` |
| `meta/CONTEXT.md` | fontes, persistência, rede, estrutura | 8 / 3 | lf | `b1b1e4f1204bfec9b547c39cb3e3e29b2de1caa4` |
| `meta/DECISIONS.md` | DEC-035 e FIX-011 | 34 / 0 | lf | `79764945863b862c062ff93406af2fcb9a4f71bd` |
| `meta/IDEAS.md` | duas concluídas | 2 / 6 | lf | `245e178649d2bc8e6d042faa4c4c6919eb224a4d` |
| `meta/ROADMAP.md` | F5 fechada; pendências do F2 | 6 / 6 | lf | `5fc955dc1c5c236cb13b2e72f9a235b7ccd0816c` |
| `meta/STATUS.md` | v0.22.0; backlog limpo | 12 / 20 | lf | `40bac57043ba9fb0c58ad86e59d2b6480bb7a8e5` |
| `meta/analises/261225-ANALISE-modificadores.md` | status | 1 / 1 | lf | `dd4a67d67550c3b44ba548ce5fc489b5f4598aa2` |
| `package-lock.json` | versão e licença | 3 / 2 | lf | `3ad1257d6fb096f04c8c72e135a021f3b17f3074` |
| `package.json` | 0.21.0 → 0.22.0; licença | 2 / 1 | lf | `671cec6dce3e3652bb4499b114172830f68d4200` |
| `scripts/build.js` | embute as fontes | 4 / 2 | lf | `5bd468db9b10b3e2e14706ca38d032875d47c3d9` |
| `scripts/ui.mjs` | 185 conferências | 9 / 0 | lf | `e2895b64c5f00498af3347cfe42874124cc973df` |
| `src/core/compact.js` | JSDoc | 1 / 0 | lf | `79c0521581e362a8d61d835cb55356868e02ee11` |
| `src/core/explore.js` | JSDoc | 2 / 0 | lf | `dc38ea16fc70e7a9952edd88079d872a3e5e4e35` |
| `src/core/export.js` | SVG do pixel art | 8 / 3 | lf | `f7f4b525cbb7d9a4e03dd3fcd26d35a3fad9e345` |
| `src/core/generate.js` | miniatura pontilhada; JSDoc | 9 / 4 | lf | `ce815093c0e2a8d20d2c489e749df7b72473a10d` |
| `src/core/stroke.js` | miniatura pontilhada | 10 / 6 | lf | `baa2e84b993eea059e72fc8a8c9ffc18f7cf7369` |
| `src/core/toast.js` | JSDoc | 2 / 0 | lf | `cd8e11b2e9ffed90a3ead8b87ee3c2a3bad72814` |
| `src/core/ui.js` | JSDoc | 11 / 0 | lf | `f4f0b38928c9be329ad43592bd609cb8b9985c3e` |
| `src/core/utils.js` | JSDoc | 5 / 0 | lf | `d7d3571b3834ddf3358c20a047bbadc816957218` |
| `src/core/view.js` | JSDoc | 8 / 0 | lf | `9b13c0649b42a109a9cd49caff63dc5cd77d97dd` |
| `src/fonts/OFL.txt` | novo: licença das fontes | 95 / 0 | lf | `3f35ce642e6aaf219499d9b2341cd8206de74c03` |
| `src/fonts/dm-mono-500.woff2` | novo: fonte (binário) | - / - | binário | `54d4a869edd9c833d71adc63950c60ba2bf71ae9` |
| `src/fonts/fraunces-500.woff2` | novo: fonte (binário) | - / - | binário | `ca56f1880ecbe22151995fb1a75050ec933e2541` |
| `src/fonts/inter-400.woff2` | novo: fonte (binário) | - / - | binário | `deb76ccdf868b3bb248bd3df1febe9201f8d1c23` |
| `src/fonts/inter-500.woff2` | novo: fonte (binário) | - / - | binário | `f00b0410f1b6bab384e151370a18b5c0cb8b4988` |
| `src/fonts/inter-600.woff2` | novo: fonte (binário) | - / - | binário | `d1eaddbc8418ff165b196c9eff8cc683e2c25bb0` |
| `src/generators/generic.js` | pixelSvg(); JSDoc | 53 / 24 | lf | `5b6a1b59189762f0aae007cb8aa0026399cfca6c` |
| `src/styles/main.css` | fontes locais; seletor do PNG | 8 / 2 | lf | `33feb7c03e469de01e4e365df325fa59156b9933` |

**Gerado por você (passo 4), não pelo chat:**

| Arquivo | Como nasce | sha1 na simulação do chat |
|---|---|---|
| `dist/vectorforge.html` | `npm run build` | `6d9f20bcf5f46e9c9af76b985c4c256d1f06f938` — se diferir, PARE: o teste do GitHub compara o `dist` versionado com um build feito no Linux |

`scripts/regress-baseline.json` e `scripts/seeds-baseline.json` **não mudam**: não rode `--update` em nenhum.

## Passos

1. `git pull --ff-only`; HEAD = `445ed08`. Diferente: PARE.
2. `git status --short -uall` = exatamente o inventário (23 ` M` e 10 `??`: `.gitattributes`, `.github/workflows/testes.yml`, `LICENSE`, `logs/2026-12-29.md`, `src/fonts/OFL.txt`, `src/fonts/dm-mono-500.woff2`, `src/fonts/fraunces-500.woff2`, `src/fonts/inter-400.woff2`, `src/fonts/inter-500.woff2`, `src/fonts/inter-600.woff2`) mais `?? meta/workorders/261229-wo0030-acabamento.md`. Faltou ou sobrou: PARE. O `.github/workflows/testes.yml` é copiado pelo dono (a ponte do chat não grava ali): se faltar, PARE e diga que falta rodar o comando de cópia que está na resposta do chat; não o crie nem o copie você. Se o `.gitattributes` novo fizer aparecer outro arquivo como modificado, PARE e liste.
3. `sha1sum` e `git diff --numstat` = o inventário; os novos de texto por `wc -l`; o fim de linha por `git ls-files --eol`, nunca por `grep` de CR. Diferente: PARE.
4. Leia o diff de `src/`, `scripts/build.js` e o `.github/workflows/testes.yml`; defeito achado vai no relatório, sem consertar. O que não ler, diga. Depois, nesta ordem, colando a saída crua:
   - `npm ci` → sem erro. Não rode `npm audit fix`.
   - `npm run regress` → 742 e 742, `mudaram: 0`, `sumiram: 0`, `novas: 0`. Outra coisa: PARE.
   - `npm run seeds` → «OK — nenhum tipo perdeu variedade», `silhueta>=25%` **53/53**.
   - `npm run build`; `grep -c "//__SCRIPT__" dist/vectorforge.html` → **0**; `grep -c "fonts.googleapis" dist/vectorforge.html` → **0**; `sha1sum` = o da tabela.
   - `npm run ui` (cerca de 1 minuto) → **185/185**, «OK — a interface se comporta como o esperado». Alguma linha `XX`: PARE e cole a linha; não repita até passar.
5. `git add` só dos caminhos do comando abaixo; `git diff --cached --stat` conferido caminho a caminho contra o inventário ANTES do commit; commit; push; `git status -sb` sem «ahead».
   - **O push pode ser recusado** com «refusing to allow … to create or update workflow … without `workflow` scope»: a credencial do dono não pode criar arquivo em `.github/workflows`. Não contorne, não mude credencial: feche com o menu, opção recomendada = o dono renovar o acesso com `gh auth refresh -s workflow` (ou refazer o login do Git) e repetir o push.
6. Depois do push, se o `gh` estiver instalado e com login: `gh run list --limit 1` até sair de «in_progress» (teto de 6 minutos) e cole o resultado. Sem `gh`, diga, e o dono confere na aba Actions. Vermelho lá: relate o passo que falhou, sem consertar.
7. Relatório. Para devolver o fim de linha, nunca o checkout do git: converta por script e confira o `sha1sum` contra `git show :<arquivo>`.

**Quem roda cada conferência:** as dos passos 4 e 6, quem aplica. **Pergunta que NÃO responde:** «presta?» — o jsdom não desenha; a aparência é o roteiro do dono, no chat.

## Commit

````
git add .gitattributes .github/workflows/testes.yml LICENSE README.md dist/vectorforge.html logs/2026-12-29.md meta/CHANGELOG.md meta/CONTEXT.md meta/DECISIONS.md meta/IDEAS.md meta/ROADMAP.md meta/STATUS.md meta/analises/261225-ANALISE-modificadores.md meta/workorders/261229-wo0030-acabamento.md package-lock.json package.json scripts/build.js scripts/ui.mjs src/core/compact.js src/core/explore.js src/core/export.js src/core/generate.js src/core/stroke.js src/core/toast.js src/core/ui.js src/core/utils.js src/core/view.js src/fonts/OFL.txt src/fonts/dm-mono-500.woff2 src/fonts/fraunces-500.woff2 src/fonts/inter-400.woff2 src/fonts/inter-500.woff2 src/fonts/inter-600.woff2 src/generators/generic.js src/styles/main.css
````

````
git commit -m "feat: acabamento antes da pausa (WO 0030)" -m "SVG do pixel art, fontes embutidas, licenca MIT, testes no GitHub e LF em todo texto. Corrige a miniatura pontilhada e o seletor do PNG no WebKit (FIX-011). Fecha a F5. Regress sem mudancas. DEC-035, v0.22.0."
````

````
git push
````

## Relatório de aplicação *(quem aplica preenche ao terminar)*

O que foi conferido, passo a passo · saída crua (número + comando) · o sha1 do `dist` · o resultado do teste no GitHub, ou por que não foi visto · o que não foi lido · o que fugiu do texto · arquivos · commit e push (com `git status -sb` sem «ahead»).
