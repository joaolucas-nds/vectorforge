// Gerado a partir de vectorforge.html v0.2.0 (F3 esbuild) — corpo das funções preservado 1:1.

export let state = {
  style: 'artdeco',
  type: 'medallion',
  comp: 0.55,
  sym: 0.5,
  sw: 1.2,
  fill: 0,
  seed: 42,
  pal: 0,
  w: 400,
  h: 400,
  text: '',
  font: 'serif',
  rep: 'none', // arranjo das cópias: 'none' | 'mirror' | 'spin-4' | 'ring-6' | 'grid-5' (DEC-033, repeat.js)
  line: 'solid', // estilo do traço: 'solid' | 'dashed' | 'dotted' | 'double' (DEC-034, stroke.js)
  wob: 0,      // tremido, 0 a 1
  copies: 1,   // quantas saíram no último desenho: menos que o pedido quando ele é pesado
  mode: 'vector',
  bg: 'palette', // fundo do desenho: 'palette' | 'white' | 'dark' (DEC-029)
  grid: false,
  draw: false,
  sketches: 0, // ornamentos feitos à mão por cima do desenho atual (não vão para link nem favorito)
  zoom: 1,
  vars: [null, null, null, null], // snapshots das miniaturas «Parecidos com este»
};

// Os nomes que o usuário lê (estilo, tipo, paleta) ficam em core/i18n.js, pela chave do id.
export const STYLES = [
  { id: 'artdeco',   icon: 'ad'  },
  { id: 'baroque',   icon: 'bq'  },
  { id: 'geometric', icon: 'geo' },
  { id: 'victorian', icon: 'vic' },
  { id: 'celtic',    icon: 'cel' },
  { id: 'islamic',   icon: 'isl' },
  { id: 'minimal',   icon: 'min' },
  { id: 'organic',   icon: 'org' },
  { id: 'botanical', icon: 'bot' },
];

export const TYPES_BY_STYLE = {
  artdeco:   ['medallion','frame','divider','corner','pattern','ornament'],
  baroque:   ['medallion','frame','divider','cartouche','swag','acanthus'],
  geometric: ['mandala','frame','divider','tessellation','star','symbol'],
  victorian: ['medallion','frame','divider','flourish','wreath','cartouche'],
  celtic:    ['knot','border','medallion','cross','knotwork','spiral'],
  islamic:   ['star','girih','arabesque','border','medallion','pattern'],
  minimal:   ['symbol','line','grid','circle','mark','glyph'],
  organic:   ['leaf','spiral','branch','flower','mandala','wave','phyllotaxis','flow'],
  botanical: ['tree','koch','dragon'],
};

export const PALETTES = [
  { id: 'noir',          stroke: '#1a1a1a', fill: '#c8a96e', bg: '#ffffff', fill2: '#f0e8d8' },
  { id: 'midnight',      stroke: '#e8e8e8', fill: '#c8a96e', bg: '#0f0f0f', fill2: '#1e1e1e' },
  { id: 'sepia',         stroke: '#4a2e0a', fill: '#8b6f3e', bg: '#f5ede0', fill2: '#e8d5ba' },
  { id: 'cobalt',        stroke: '#1a2a5e', fill: '#4a7ab5', bg: '#f0f4ff', fill2: '#d8e4f0' },
  { id: 'forest',        stroke: '#1a3a1a', fill: '#4a8a4a', bg: '#f0f5f0', fill2: '#d0e8d0' },
  { id: 'crimson',       stroke: '#3a0a0a', fill: '#8a1a1a', bg: '#fff0f0', fill2: '#f0d0d0' },
  { id: 'lilac',         stroke: '#2a1a4a', fill: '#7a4a9a', bg: '#f5f0ff', fill2: '#e8d8f8' },
  { id: 'copper',        stroke: '#2a1a0a', fill: '#9a5a2a', bg: '#fff8f0', fill2: '#f0e0c8' },
];

export const FONTS = ['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy'];

/**
 * Revisão dos geradores. Link e favorito guardam só os parâmetros, então mudar um gerador muda o que
 * eles mostram; a revisão gravada neles deixa a interface avisar. Suba junto com toda regravação da
 * linha de base do `npm run regress` que mude uma saída antiga — o `npm run ui` cobra.
 */
export const ART_REV = 1;

/** Tipos em que o texto do Texto → Forma vira o desenho. */
export const TEXT_TYPES = ['glyph', 'symbol', 'mark'];
/** O texto deste retrato aparece no desenho? */
export const usesText = s => s.mode === 'vector' && TEXT_TYPES.includes(s.type) && s.text.trim() !== '';

/** Formato da paleta própria: traço-acento-fundo em hexadecimal, sem o #. Cabe num link. */
export const CUSTOM_PAL = /^[0-9a-f]{6}-[0-9a-f]{6}-[0-9a-f]{6}$/;

/** Mistura duas cores #rrggbb (k = peso da segunda). */
function mix(a, b, k) {
  const ch = (c, i) => parseInt(c.slice(i, i + 2), 16);
  return '#' + [1, 3, 5].map(i => Math.round(ch(a, i) * (1 - k) + ch(b, i) * k).toString(16).padStart(2, '0')).join('');
}

/**
 * Cores de uma paleta: das 8 prontas (índice) ou própria (texto `traço-acento-fundo`).
 * Gerador lê a paleta SEMPRE por aqui, nunca por PALETTES[state.pal]: índice não alcança a própria.
 * @param {number|string} [pal] - a atual, por padrão
 */
export function palette(pal = state.pal) {
  if (typeof pal === 'number') return PALETTES[pal];
  const [stroke, fill, bg] = pal.split('-').map(c => '#' + c);
  return { id: 'custom', stroke, fill, bg, fill2: mix(bg, fill, 0.28) };
}

/**
 * Cor de fundo do desenho, pela escolha do usuário: a da paleta, branco ou preto.
 * @param {number|string} [pal] - paleta (a atual, por padrão)
 * @param {string} [bg] - 'palette' | 'white' | 'dark' (o atual, por padrão)
 */
export function canvasBg(pal = state.pal, bg = state.bg) {
  return bg === 'white' ? '#ffffff' : bg === 'dark' ? '#111111' : palette(pal).bg;
}

/** Os campos que definem um desenho — o retrato usado por histórico, variações, link e favoritos. */
export const SNAP_KEYS = ['style', 'type', 'comp', 'sym', 'sw', 'fill', 'pal', 'seed', 'w', 'h', 'bg', 'mode', 'text', 'font', 'rep', 'line', 'wob'];

/** Retrato do desenho atual (campos sempre na mesma ordem, para comparar por JSON). */
export function snapshot() {
  return Object.fromEntries(SNAP_KEYS.map(k => [k, state[k]]));
}

/**
 * Roda fn com o `state` igual ao retrato, e o devolve como estava. Vários geradores leem tamanho e
 * paleta do `state`; sem isto, a miniatura de um desenho sairia com o canvas e as cores de outro.
 */
export function withSnapshot(s, fn) {
  const before = snapshot();
  try { Object.assign(state, s); return fn(); } finally { Object.assign(state, before); }
}
