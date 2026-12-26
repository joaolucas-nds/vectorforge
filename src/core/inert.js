// src/core/inert.js
// Controles que não mudam nada no desenho atual (DEC-031). A tabela lista só o que NUNCA age no tipo,
// seja qual for o seed; onde o efeito depende do seed o controle fica ativo, para não apagar e
// acender a cada sorteio. O `npm run ui` mede os geradores e reprova se a tabela envelhecer.

import { usesText } from './state.js';

export const INERT = {
  sym: ['artdeco/medallion', 'artdeco/frame', 'artdeco/divider', 'artdeco/corner', 'artdeco/ornament',
        'baroque/medallion', 'baroque/frame', 'baroque/divider', 'baroque/cartouche', 'baroque/swag', 'baroque/acanthus',
        'victorian/frame', 'victorian/divider', 'victorian/flourish', 'victorian/wreath', 'victorian/cartouche',
        'celtic/border', 'celtic/cross', 'celtic/knotwork', 'celtic/spiral',
        'islamic/girih', 'islamic/border', 'islamic/pattern',
        'minimal/line', 'minimal/grid', 'minimal/circle', 'minimal/mark', 'minimal/glyph',
        'organic/spiral', 'organic/branch', 'organic/flower', 'organic/wave'],
  comp: ['baroque/cartouche', 'geometric/frame', 'geometric/symbol', 'victorian/cartouche'],
  fill: ['baroque/cartouche', 'celtic/knotwork', 'organic/wave', 'botanical/tree', 'botanical/koch', 'botanical/dragon'],
};

/**
 * Por que um controle não age neste retrato.
 * @param {string} key - 'comp' | 'sym' | 'rep' | 'sw' | 'line' | 'wob' | 'fill' | 'seed'
 * @param {object} s - retrato
 * @returns {'pixel'|'text'|'type'|null} null = age
 */
export function whyInert(key, s) {
  if (s.mode === 'pixel') return ['rep', 'sw', 'line', 'wob', 'fill', 'seed'].includes(key) ? 'pixel' : null;
  if (usesText(s)) return ['sw', 'rep', 'line', 'wob'].includes(key) ? null : 'text';
  return INERT[key]?.includes(`${s.style}/${s.type}`) ? 'type' : null;
}
