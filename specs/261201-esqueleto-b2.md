# SPEC — F5, lote B2: Barroco + Vitoriano com esqueleto semeado

> **Status:** Implementada pela WO 0023 (v0.15.0) · **Data:** 2026-12-01
> **Origem:** frente B escolhida pelo dono — o esqueleto nos 18 tipos dos lotes 2 e 3 abaixo de 25% [relatado pelo dono, 2026-11-23]; lote B2 pedido em 2026-12-01 («siga para o lote B2 (Barroco + Vitoriano)»).

## Problema
Dez tipos do Barroco e do Vitoriano variavam o detalhe dentro do mesmo contorno (medido em `8ab1264`, silhueta%): baroque cartouche 18,8 · divider 21,8 · frame 10,5 · medallion 7,6; victorian cartouche 21,7 · divider 0,0 · flourish 21,6 · frame 9,6 · medallion 8,9 · wreath 5,4. A coroa vitoriana não tinha nenhuma escolha semeada (só o tamanho das folhas variava).

## Critérios de aceite
- [x] Os 10 tipos com `silhueta%` ≥ 25 (medido na cópia do chat: baroque cartouche 58,2 · divider 39,7 · frame 80,5 · medallion 34,0; victorian cartouche 59,4 · divider 44,2 · flourish 49,6 · frame 79,8 · medallion 36,9 · wreath 45,5). Placar `silhueta>=25%`: 43/53 → 53/53.
- [x] `npm run regress`: mudam só chaves dos 10 tipos (56 chaves; `victorian/flourish` muda 2 das 6 — as outras caem na haste «alta», igual à de antes).
- [x] Compartilhados sem vazamento: `baroque/acanthus` (mesmo gerador do flourish), `baroque/swag` e os divisores do B1 iguais (regress).
- [x] Pior caso (Complexity 1 · Symmetry 1, canvas 400) ≤ 120 KB: flourish 24,3 KB; o resto ≤ 19,6 KB.
- [x] `dist`: `//__SCRIPT__` = 0; sonda de UI 18/18; sonda do lote (10 tipos × 4 seeds) sem vazio e sem erro de JS.
- [x] Folhas de contato olhadas: `../261201-lote-b2-barroco-12-seeds.png` e `../261201-lote-b2-vitoriano-12-seeds.png`.
- [x] Roteiro visual do dono — 1–11 ok [relatado pelo dono, 2026-12-02].

## Decisões
- **Esqueleto por tipo:** divisores — o mesmo do B1 (comprimento, linhas, partido) mais a linha em curva (festão); cartelas — proporção (larga · alta · redonda · faixa) × escala, listas em ordem diferente em cada estilo; molduras — caixa × parte, como no B1; medalhão barroco — proporção da oval × escala, com as volutas, a coroa e a base acompanhando a oval; medalhão vitoriano — escala × montagem (nenhuma · pendurado por fita com laço · camafeu oval · quadro quadrado); flourish — haste alta · curta · par · trio; coroa — forma (fechada · aberta no alto com laço · meia coroa · oval) × escala × miolo (estrela · laço · nenhum).
- **Compartilhados (DEC-018/019):** o `genDivider` passa a ter a linha fixa só no ramo genérico; o `genBQCartouche` recebe o esqueleto nos dois estilos; o `genBQAcanthus` só no Vitoriano — o Barroco chama a mesma haste uma vez e não consome o seed a mais.

## Fora de escopo
Text→Form; Pixel Art; os tipos que já estavam acima de 25%.
