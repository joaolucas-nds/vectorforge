# SPEC — F5, lote 5b: Orgânico com esqueleto semeado

> **Status:** Implementada na WO 0018 (v0.13.0) · **Data:** 2026-11-21
> **Origem:** frente A escolhida pelo dono — «próxima frente: A (Minimal + Orgânico com esqueleto)» [relatado pelo dono, 2026-11-20]; depois do roteiro do Minimal, «segue para o lote 5b (Orgânico)» [relatado pelo dono, 2026-11-21].

## Problema
`spiral`, `flower`, `mandala` e `phyllotaxis` saíam iguais para qualquer seed (silhueta 0%, 1 cara); `leaf`, `branch`, `wave` e `flow` variavam pelo ruído, mas dentro do mesmo contorno (silhueta 12–27%). `organic/mandala` era a `genMandala` geométrica com n = 8.

## Critérios de aceite
- [x] Os 8 tipos com `silhueta%` ≥ 25 no `npm run seeds` (medido: branch 58,7 · flow 41,8 · flower 36,9 · leaf 52,2 · mandala 32,8 · phyllotaxis 46,1 · spiral 46,0 · wave 73,3).
- [x] `npm run regress`: mudam só as 48 chaves `organic/*`.
- [x] Identidade do Orgânico: curvas, crescimento, ruído; nada de quina reta — folhas de contato `../261121-lote5b-organico-10-seeds.png` e `../261121-lote5b-flower-spiral-12.png`.
- [x] Pior caso (Complexity 0,95 · Symmetry 1, canvas 400) ≤ 120 KB: `flow` 105,2 KB; o resto ≤ 56,2 KB.
- [x] `organic/mandala` com gerador próprio (`genOrganicMandala`); a `genMandala` não muda para o Geométrico, o fallback e o Text→Form.
- [x] Roteiro visual do dono — 1–9 ok [relatado pelo dono, 2026-11-23].

## Decisões
- **Esqueleto por tipo:** leaf — arranjo (radial · única · par · ramo · leque) × formato; spiral — composição (disco · náutilo · báculo · voluta dupla · trio) × sentido; branch — hábito (ereto · inclinado · chorão · coral · trepadeira) × remate; flower — forma (corola · dobrada · no caule · tulipa · ramalhete) × pétala; mandala — contorno × forma (inteira · meia) × escala × motivo por anel; phyllotaxis — envelope (disco · anel · girassol · oval · setor · par) × perfil do ponto × escala; wave — orientação × extensão × comprimento de onda; flow — envelope × escala do campo.
- **O ruído continua:** o Simplex dá a textura natural por cima do esqueleto; os sliders mantêm o papel.

## Fora de escopo
O esqueleto nos 18 tipos dos lotes 2 e 3 abaixo de 25%; Text→Form.
