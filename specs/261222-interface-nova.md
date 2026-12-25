# SPEC — Interface nova (F4/B): português com seletor EN, layout em seções, link, favoritos e celular

> **Status:** concluída em 2026-12-25 — as três recomendações aceitas pelo dono em 2026-12-22 (DEC-029). Lote 1 entregue em v0.16.0, roteiro ok; lote 2 em v0.17.0, roteiro ok; lote 3 em v0.18.0, roteiro ok; lote 4 em v0.19.0, roteiro ok.
> Fase B da análise `meta/analises/261112-ANALISE-exploracao-e-ux.md`. Decisões de origem: DEC-015 (ciclo de exploração), DEC-016 (PT com seletor EN; mockup antes de código).
> **Desenho de referência:** o mockup aprovado como está [relatado pelo dono, 2026-11-15] — https://claude.ai/artifact/RVCGHQTZPrHk39ntQ7627f (quadros «Editor — desktop», «Estados e mensagens» e «Celular»). Onde a spec se afasta dele, diz por quê.
> Medições: v0.15.0 (`057098f`), Chrome real no ambiente do chat, 2026-12-22 [medido por instrumento].

## Problema
A interface não explica o que está acontecendo e, no celular, não funciona. O que foi medido na versão no ar:

1. **Texto → Forma está quebrado.** O texto sai atrás de um disco preto: `doGen` passa `SO` vazio para `genTextShape`, e os círculos sem `fill="none"` nascem preenchidos. O texto também entra no SVG sem escape: digitar `<b>&` desmonta o desenho.
2. **Miniaturas erradas em 18 dos 53 tipos.** Os geradores que ocupam a página (molduras, divisores, padrões, bordas, `swag`, `line`, `grid`, `wave`) leem `state.w`/`state.h`, mas a miniatura mostra só um recorte de 60×60: em `artdeco/frame`, 3 das 4 saem em branco. A interface nova usa miniatura em três lugares (parecidos, histórico, favoritos).
3. **Controle que nunca age, sem aviso** (200 seeds por tipo, vários valores de cada controle, SVG idêntico byte a byte):
   - **Simetria: 32 dos 53 tipos** — `artdeco/{medallion,frame,divider,corner,ornament}` · `baroque/*` (os 6) · `victorian/{frame,divider,flourish,wreath,cartouche}` · `celtic/{border,cross,knotwork,spiral}` · `islamic/{girih,border,pattern}` · `minimal/{line,grid,circle,mark,glyph}` · `organic/{spiral,branch,flower,wave}`.
   - **Complexidade: 4** — `baroque/cartouche`, `geometric/frame`, `geometric/symbol`, `victorian/cartouche`.
   - **Preenchimento: 6** — `baroque/cartouche`, `celtic/knotwork`, `organic/wave`, `botanical/{tree,koch,dragon}`.
   - **Espessura: 0.** Em outros tipos o efeito depende do seed.
4. **O fundo da paleta nunca é usado.** `PALETTES[].bg` não é lido por ninguém; com Midnight (traço quase branco) sobre o fundo branco, o desenho quase some.
5. **Desfazer não cobre o canvas:** o histórico não guarda largura e altura, então mudar para 16:9 não se desfaz.
6. **Celular (390 px):** os dois painéis ocupam a tela e o canvas some.
7. **Cadeados cortados** na borda do painel esquerdo, em 1440 px.

## Critérios de aceite (verificáveis)

### Lote 1 — Fundação e consertos (v0.16.0), no layout atual
- [x] Textos da interface num módulo só (`src/core/i18n.js`), com PT e EN; nenhum rótulo escrito direto no HTML ou no JS. Toda chave existe nos dois idiomas (teste).
- [x] Seletor **PT | EN** no topo: troca na hora, sem redesenhar a arte, e é lembrado. Primeira visita: português.
- [x] Texto → Forma mostra a palavra legível dentro do anel, com o traço da paleta. `<`, `&` e aspas aparecem como caracteres.
- [x] A miniatura mostra o desenho inteiro nos 53 tipos, na proporção do canvas.
- [x] Desfazer e refazer cobrem largura e altura.
- [x] A rede de interface roda sobre o `dist/` e cobre tudo acima (ponto de decisão 3).
- [x] `npm run regress` com 0 mudanças.

> Entrou no lote além do previsto: o PNG saía cortado e o SVG mudava de tamanho com o zoom (FIX-006, achado ao ler o `export.js`); e o fundo da paleta (ponto 2), por ser conserto de Midnight.

### Lote 2 — Layout de desktop (v0.17.0)
- [x] Os três painéis do mockup: controles à esquerda, canvas no centro com a faixa «Parecidos com este» e «Histórico», exportar e favoritos à direita. O painel de favoritos nasce no lote 3.
- [x] Topo com desfazer, refazer, **Novo seed (R)**, **Surpreender (Espaço)** e idioma. Modo Vetor/Pixel art na barra acima do canvas.
- [x] Seções recolhíveis: Estilo e tipo · Forma · Traço e preenchimento · Cor · Canvas · Texto → Forma. A recolhida mostra o resumo e quantos cadeados tem; o estado aberto/fechado é lembrado.
- [x] Rótulos por extenso, com dica (o que faz e o atalho) que também aparece com o foco do teclado.
- [x] Seed digitável, de 1 a 999. Valor inválido volta ao anterior ao sair do campo.
- [x] Histórico: as 12 últimas miniaturas, clicáveis; a atual destacada. O limite de 60 estados do desfazer não muda.
- [x] PNG com escolha de resolução: 1×, 2× (padrão) e 4×.
- [x] Tudo alcançável por teclado, com foco visível; texto com contraste de pelo menos 4,5:1. Zero elemento clicável que não seja botão, link ou campo.
- [x] Em 1440×900 e em 1280×720, nada cortado e nenhuma rolagem horizontal.

> Afasta-se do mockup em três pontos: as amostras de paleta mostram também o fundo; o desenho não tem canto arredondado (custava tempo por clique); e a faixa do histórico aparece um instante depois do desenho. Entrou além do previsto: rolagem do desenho com zoom alto e o empilhamento provisório em tela estreita.

### Lote 3 — Estados, link, favoritos e paleta (v0.18.0)
- [x] Controle que nunca age no tipo atual aparece apagado e desabilitado, com o motivo escrito («Simetria não muda nada no tipo cartela»). O valor e o cadeado se conservam ao trocar de tipo.
- [x] Texto digitado num tipo que o ignora: aviso com o botão «Mostrar como glyph», que muda para `minimal/glyph` e mantém o texto.
- [x] Surpreender com tudo travado: aviso visível com «Destravar tudo».
- [x] O histórico guarda também texto, fonte, fundo e modo (hoje, voltar a um glifo com texto usa o texto atual).
- [x] **Copiar link deste desenho:** abrir o link em outra aba dá o mesmo SVG, byte a byte. Cobre estilo, tipo, sliders, paleta, seed, canvas, fundo, modo, texto e fonte.
- [x] Link malformado, com valor fora da faixa ou com HTML no texto abre o editor sem erro e sem executar nada.
- [x] O endereço acompanha o desenho sem encher o histórico do navegador.
- [x] Favoritos: salvar, abrir, remover, exportar e importar `.json`. Ficam no navegador; se ele não deixar gravar, a interface avisa e o resto funciona. Importar nunca apaga os que já existem.
- [x] **Paleta harmônica aleatória:** gera traço, acento e fundo com contraste de pelo menos 4,5:1 entre traço e fundo; entra no histórico, no link e nos favoritos.

> Diferenças em relação ao previsto: o link e o favorito guardam a revisão dos geradores, não a versão do app, para o aviso só aparecer quando o desenho pode mesmo ter mudado; o ornamento feito à mão não cabe no link, e o aviso diz isso; remover favorito tem desfazer.

### Lote 4 — Celular (v0.19.0)
- [x] Até 760 px de largura: canvas no alto, quatro miniaturas parecidas, abas **Estilo · Forma · Cor · Exportar** e, sempre à mão, Novo seed e Surpreender.
- [x] Alvos de toque com pelo menos 44 px, cadeados inclusive (o mockup os desenha com 28 px).
- [x] Em 390×844 e 360×640: canvas inteiro visível, sem rolagem horizontal.
- [x] Desenhar à mão funciona com o dedo.

> Diferenças em relação ao previsto: vale até 860 px, e também no celular deitado; as ferramentas de zoom, fundo, grade e desenho, ausentes do mockup, ficam ao lado do desenho; o histórico em miniaturas não aparece no celular. Motivos em DEC-032.

**Todos os lotes:** `npm run regress` com 0 mudanças (salvo o ponto de decisão 2, que não passa por gerador), `npm run seeds` sem perda, zero erro de JS, um roteiro visual do dono.

## Pontos de decisão
> Respondidos: sim aos três [relatado pelo dono, 2026-12-22]. Registro em DEC-029.

1. **Nomes dos tipos em português?** O mockup aprovado traduz os estilos, mas deixa os tipos em inglês (medallion, frame…). **[proposto pelo assistente]** Traduzir no PT (medalhão, moldura, divisor…) e deixar o inglês no EN. *Contra:* afasta-se do mockup aprovado, e termos como `girih` e `koch` ficam iguais nos dois.
2. **O fundo da paleta passa a valer?** O mockup diz «traço, acento e fundo». **[proposto pelo assistente]** Sim: o fundo do desenho vem da paleta, e o botão de fundo alterna entre paleta, branco e preto. *Contra:* muda a cor de fundo do SVG e do PNG em 7 das 8 paletas; quem quer fundo branco passa a escolher.
3. **A sonda de interface entra no repositório como `npm run ui`?** Hoje ela mora na pasta-pai e procura textos em inglês e classes que esta frente vai trocar. **[proposto pelo assistente]** Sim, no lote 1, com `jsdom` como dependência de desenvolvimento: são quatro lotes só de interface, e o regress e o seeds não a enxergam. *Contra:* cerca de 60 pacotes a mais no `npm ci`; nada muda no arquivo que o usuário abre.

## Decisões de design
- **Fundação antes do layout.** O STATUS listava o layout primeiro; a ordem mudou porque todo rótulo novo precisaria nascer duas vezes sem o dicionário, e a rede tem de existir antes da troca grande.
- **Tabela fixa para controle sem efeito**, só com o que nunca age. Onde o efeito depende do seed, o controle fica ativo: apagar e acender a cada sorteio confundiria mais. A tabela é conferida por teste contra os geradores, senão envelhece calada.
- **Desabilitar a Simetria em 32 tipos é honesto, mas não é o ideal.** Fazer a Simetria agir neles é trabalho de gerador e está no IDEAS, fora desta frente.
- **Um retrato só do desenho** (`snapshot`), ampliado com canvas, fundo, modo, texto e fonte. Histórico, link e favoritos usam o mesmo, para não divergirem.
- **Formato do link:** o do mockup, ampliado — `#s=artdeco&t=medallion&c=62&y=50&w=12&f=25&p=0&seed=42&cw=400&ch=400` e, só quando fogem do padrão, fundo, modo, texto e fonte. Paleta própria vai em hexadecimais. Todo valor passa por lista permitida ou faixa.
- **O link promete o desenho nesta versão.** Mudança futura num gerador muda o que um link ou favorito antigo mostra. Os dois guardam a versão; quando ela difere, um aviso discreto diz que o desenho pode ter mudado.
- **Aberto do disco (`file://`),** o link copiado aponta para o endereço público do GitHub Pages: um caminho local não serve a mais ninguém.
- **Nada de framework** (DEC-001): HTML, CSS e módulos do próprio projeto. Inter entra ao lado de DM Mono e Fraunces, com fonte do sistema como reserva.

## Armadilhas (para a WO de cada lote)
- `doGen` usa `#gen-btn` e `updateInfo` usa `#info-box`; os dois somem no layout novo. Sem tratar, o desenho para na primeira linha.
- **Espaço com o foco num botão.** Hoje os estilos são `div`; virando botões, o foco fica neles depois do clique. Regra: o Espaço sorteia, salvo se o foco chegou ali pelo teclado (Tab) — aí ele aciona o botão. Testar os dois.
- Handler novo em `onclick=""` precisa entrar em `window` (Armadilha 8 do CONTEXT). O `outerHTML` do desenho invalida referências (Armadilha 1).
- O `index.html` da raiz redireciona e **perde o que vem depois do `#`** (medido). O redirecionamento tem de repassá-lo, senão `…/vectorforge/#s=…` abre o desenho padrão.
- `resize` no celular dispara quando a barra do navegador some; o re-enquadramento não pode apagar o zoom do usuário.
- Miniaturas de tipo pesado (até ~120 KB de SVG): o histórico guarda a miniatura pronta, não regenera as 12 a cada clique.
- A trava do orçamento de 30 ms do sorteio (DEC-022) não pode passar a incluir as miniaturas.

## Fora de escopo
Fazer a Simetria agir nos 32 tipos; modificadores universais (F5); edição de cores à mão; conta ou nuvem; aplicativo instalável; desfazer do modo Desenhar.

## Passos
1. O dono responde aos três pontos; as respostas viram DEC-029.
2. Lote 1: código na pasta, testado no ambiente do chat, WO de conferência (build, regress, seeds e ui no Windows), roteiro do dono.
3. Lotes 2, 3 e 4, um por vez, cada um só depois do roteiro do anterior.
4. Ao fim do lote 4, a F4 fecha no ROADMAP.
