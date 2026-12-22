// src/core/i18n.js
// Textos da interface em português e inglês (DEC-029). Todo rótulo que o usuário lê mora aqui:
// o HTML aponta a chave por atributo (data-i18n, data-i18n-tip, data-i18n-ph) e o JS chama t().
// Os ids internos (estilo, tipo) continuam em inglês no estado e no nome do arquivo exportado.

import { setTip } from './tips.js';

export const LANGS = ['pt', 'en'];
const DEFAULT_LANG = 'pt';
const STORE_KEY = 'vf-lang';

/** Dicionários. As duas línguas têm de ter as mesmas chaves — `npm run ui` confere. */
export const DICT = {
  pt: {
    'app.title': 'VectorForge — gerador procedural de arte vetorial',
    'lang.group': 'Idioma', 'lang.pt': 'Português', 'lang.en': 'English',
    'mode.group': 'Modo', 'mode.vector': 'Vetor', 'mode.pixel': 'Pixel art',
    'area.controls': 'Controles', 'area.view': 'Visualização', 'area.export': 'Exportar',
    'act.history': 'Desfazer e refazer', 'act.undo': 'Desfazer (Ctrl+Z)', 'act.redo': 'Refazer (Ctrl+Shift+Z)',
    'act.newSeed': 'Novo seed', 'act.newSeed.tip': 'Mesmos ajustes, outro sorteio (R)',
    'act.surprise': 'Surpreender', 'act.surprise.tip': 'Sorteia tudo o que não estiver travado (Espaço)',
    'key.space': 'Espaço',
    'sec.style': 'Estilo e tipo', 'sec.shape': 'Forma', 'sec.stroke': 'Traço e preenchimento', 'sec.color': 'Cor',
    'sec.canvas': 'Canvas', 'sec.text': 'Texto → Forma',
    'style.count': 'Estilo · {n}', 'type.count': 'Tipo · {n} neste estilo',
    'par.comp': 'Complexidade', 'par.comp.tip': 'Densidade: mais camadas, pétalas e detalhes',
    'par.sym': 'Simetria', 'par.sym.tip': 'Número de eixos e repetições em volta do centro',
    'par.sw': 'Espessura do traço', 'par.sw.tip': 'Largura da linha, em px a 100% de zoom',
    'par.fill': 'Preenchimento', 'par.fill.tip': 'Opacidade da cor de acento nas áreas fechadas',
    'par.seed': 'Seed', 'par.seed.tip': 'O sorteio por trás do desenho: mesmo seed, mesmo desenho',
    'par.style': 'Estilo', 'par.type': 'Tipo', 'par.pal': 'Paleta',
    'canvas.w': 'Largura', 'canvas.h': 'Altura',
    'lock.on': 'Travado — Surpreender não muda: {name}', 'lock.off': 'Destravado — Surpreender pode mudar: {name}',
    'lock.count': '{n} travados nesta seção',
    'text.ph': 'ex.: AURA, ☽, OM…', 'text.hint': 'só em glifo, símbolo e marca', 'text.font': 'Fonte do texto',
    'font.serif': 'Serifa', 'font.sans-serif': 'Sem serifa', 'font.monospace': 'Mono', 'font.cursive': 'Cursiva', 'font.fantasy': 'Fantasia',
    'view.out': 'Diminuir zoom', 'view.in': 'Aumentar zoom', 'view.fit': 'Ajustar à tela',
    'view.grid': 'Grade', 'view.draw': 'Desenhar à mão',
    'bg.palette': 'Fundo: cor da paleta — clique para branco', 'bg.white': 'Fundo: branco — clique para preto', 'bg.dark': 'Fundo: preto — clique para a cor da paleta',
    'exp.title': 'Exportar', 'exp.svg': 'Baixar SVG', 'exp.png': 'PNG', 'exp.scale': 'Resolução do PNG', 'exp.size': 'PNG de {w} × {h} px',
    'exp.copy': 'Copiar código SVG',
    'vars.title': 'Parecidos com este', 'vars.hint': 'ajustes ±20, seed novo',
    'hist.title': 'Histórico', 'hist.hint': 'clique para voltar · Ctrl+Z', 'hist.item': '{what} · seed {seed} · {w}×{h}',
    'var.current': 'Atual', 'var.like': 'Parecido — complexidade {comp} · simetria {sym} · seed {seed}',
    'info.meta': 'seed {seed} · {w}×{h} · ~{n} elementos',
    'st.ready': 'Pronto', 'st.working': 'Gerando…', 'st.done': 'Pronto',
    'st.pixel': 'Pixel art · {w}×{h}',
    'st.allLocked': 'Tudo está travado — destrave algo para surpreender',
    'st.sketch': 'Ornamento criado a partir do rabisco',
    'st.svg': 'SVG exportado ✓', 'st.png': 'PNG {n}× exportado ✓', 'st.pngFail': 'O navegador não conseguiu gerar um PNG deste tamanho — tente uma resolução menor', 'st.pngPixel': 'PNG do pixel art exportado ✓',
    'st.copied': 'Código SVG copiado ✓', 'st.copyFail': 'O navegador não deixou copiar — use o botão SVG',
    'style.artdeco': 'Art Deco', 'style.baroque': 'Barroco', 'style.geometric': 'Geométrico', 'style.victorian': 'Vitoriano',
    'style.celtic': 'Celta', 'style.islamic': 'Islâmico', 'style.minimal': 'Minimal', 'style.organic': 'Orgânico', 'style.botanical': 'Botânico',
    'type.medallion': 'medalhão', 'type.frame': 'moldura', 'type.divider': 'divisor', 'type.corner': 'canto', 'type.pattern': 'padrão',
    'type.ornament': 'ornamento', 'type.cartouche': 'cartela', 'type.swag': 'guirlanda', 'type.acanthus': 'acanto',
    'type.mandala': 'mandala', 'type.tessellation': 'tesselação', 'type.star': 'estrela', 'type.symbol': 'símbolo',
    'type.flourish': 'floreio', 'type.wreath': 'coroa', 'type.knot': 'nó', 'type.border': 'borda', 'type.cross': 'cruz',
    'type.knotwork': 'entrelaçado', 'type.spiral': 'espiral', 'type.girih': 'girih', 'type.arabesque': 'arabesco',
    'type.line': 'linha', 'type.grid': 'grade', 'type.circle': 'círculos', 'type.mark': 'marca', 'type.glyph': 'glifo',
    'type.leaf': 'folha', 'type.branch': 'galho', 'type.flower': 'flor', 'type.wave': 'onda', 'type.phyllotaxis': 'filotaxia',
    'type.flow': 'fluxo', 'type.tree': 'árvore', 'type.koch': 'koch', 'type.dragon': 'dragão',
    'pal.noir': 'Noir & Gold', 'pal.midnight': 'Midnight', 'pal.sepia': 'Sépia', 'pal.cobalt': 'Cobalto',
    'pal.forest': 'Floresta', 'pal.crimson': 'Carmim', 'pal.lilac': 'Lilás', 'pal.copper': 'Cobre',
  },
  en: {
    'app.title': 'VectorForge — Procedural Art Generator',
    'lang.group': 'Language', 'lang.pt': 'Português', 'lang.en': 'English',
    'mode.group': 'Mode', 'mode.vector': 'Vector', 'mode.pixel': 'Pixel art',
    'area.controls': 'Controls', 'area.view': 'View', 'area.export': 'Export',
    'act.history': 'Undo and redo', 'act.undo': 'Undo (Ctrl+Z)', 'act.redo': 'Redo (Ctrl+Shift+Z)',
    'act.newSeed': 'New seed', 'act.newSeed.tip': 'Same settings, new seed (R)',
    'act.surprise': 'Surprise', 'act.surprise.tip': 'Randomize everything that is not locked (Space)',
    'key.space': 'Space',
    'sec.style': 'Style and type', 'sec.shape': 'Shape', 'sec.stroke': 'Stroke and fill', 'sec.color': 'Color',
    'sec.canvas': 'Canvas', 'sec.text': 'Text → Form',
    'style.count': 'Style · {n}', 'type.count': 'Type · {n} in this style',
    'par.comp': 'Complexity', 'par.comp.tip': 'Density: more layers, petals and details',
    'par.sym': 'Symmetry', 'par.sym.tip': 'Number of axes and repeats around the center',
    'par.sw': 'Stroke width', 'par.sw.tip': 'Line width, in px at 100% zoom',
    'par.fill': 'Fill', 'par.fill.tip': 'Accent color opacity in closed areas',
    'par.seed': 'Seed', 'par.seed.tip': 'The draw behind the artwork: same seed, same artwork',
    'par.style': 'Style', 'par.type': 'Type', 'par.pal': 'Palette',
    'canvas.w': 'Width', 'canvas.h': 'Height',
    'lock.on': 'Locked — Surprise keeps: {name}', 'lock.off': 'Unlocked — Surprise may change: {name}',
    'lock.count': '{n} locked in this section',
    'text.ph': 'e.g. AURA, ☽, OM…', 'text.hint': 'glyph, symbol and mark only', 'text.font': 'Text font',
    'font.serif': 'Serif', 'font.sans-serif': 'Sans', 'font.monospace': 'Mono', 'font.cursive': 'Cursive', 'font.fantasy': 'Fantasy',
    'view.out': 'Zoom out', 'view.in': 'Zoom in', 'view.fit': 'Fit to screen',
    'view.grid': 'Grid', 'view.draw': 'Draw by hand',
    'bg.palette': 'Background: palette color — click for white', 'bg.white': 'Background: white — click for black', 'bg.dark': 'Background: black — click for the palette color',
    'exp.title': 'Export', 'exp.svg': 'Download SVG', 'exp.png': 'PNG', 'exp.scale': 'PNG resolution', 'exp.size': 'PNG at {w} × {h} px',
    'exp.copy': 'Copy SVG code',
    'vars.title': 'Like this', 'vars.hint': 'settings ±20, new seed',
    'hist.title': 'History', 'hist.hint': 'click to go back · Ctrl+Z', 'hist.item': '{what} · seed {seed} · {w}×{h}',
    'var.current': 'Current', 'var.like': 'Like this — complexity {comp} · symmetry {sym} · seed {seed}',
    'info.meta': 'seed {seed} · {w}×{h} · ~{n} elements',
    'st.ready': 'Ready', 'st.working': 'Generating…', 'st.done': 'Done',
    'st.pixel': 'Pixel art · {w}×{h}',
    'st.allLocked': 'Everything is locked — unlock something to surprise',
    'st.sketch': 'Ornament placed from sketch',
    'st.svg': 'SVG exported ✓', 'st.png': 'PNG {n}× exported ✓', 'st.pngFail': 'The browser could not make a PNG this large — try a lower resolution', 'st.pngPixel': 'Pixel art PNG exported ✓',
    'st.copied': 'SVG code copied ✓', 'st.copyFail': 'The browser blocked copying — use the SVG button',
    'style.artdeco': 'Art Deco', 'style.baroque': 'Baroque', 'style.geometric': 'Geometric', 'style.victorian': 'Victorian',
    'style.celtic': 'Celtic', 'style.islamic': 'Islamic', 'style.minimal': 'Minimal', 'style.organic': 'Organic', 'style.botanical': 'Botanical',
    'type.medallion': 'medallion', 'type.frame': 'frame', 'type.divider': 'divider', 'type.corner': 'corner', 'type.pattern': 'pattern',
    'type.ornament': 'ornament', 'type.cartouche': 'cartouche', 'type.swag': 'swag', 'type.acanthus': 'acanthus',
    'type.mandala': 'mandala', 'type.tessellation': 'tessellation', 'type.star': 'star', 'type.symbol': 'symbol',
    'type.flourish': 'flourish', 'type.wreath': 'wreath', 'type.knot': 'knot', 'type.border': 'border', 'type.cross': 'cross',
    'type.knotwork': 'knotwork', 'type.spiral': 'spiral', 'type.girih': 'girih', 'type.arabesque': 'arabesque',
    'type.line': 'line', 'type.grid': 'grid', 'type.circle': 'circle', 'type.mark': 'mark', 'type.glyph': 'glyph',
    'type.leaf': 'leaf', 'type.branch': 'branch', 'type.flower': 'flower', 'type.wave': 'wave', 'type.phyllotaxis': 'phyllotaxis',
    'type.flow': 'flow', 'type.tree': 'tree', 'type.koch': 'koch', 'type.dragon': 'dragon',
    'pal.noir': 'Noir & Gold', 'pal.midnight': 'Midnight', 'pal.sepia': 'Sepia', 'pal.cobalt': 'Cobalt',
    'pal.forest': 'Forest', 'pal.crimson': 'Crimson', 'pal.lilac': 'Lilac', 'pal.copper': 'Copper',
  },
};

let lang = DEFAULT_LANG;
const listeners = [];

/** Idioma atual ('pt' ou 'en'). */
export function getLang() { return lang; }

/**
 * Texto de uma chave no idioma atual, com {variáveis} substituídas. Chave inexistente devolve a
 * própria chave: aparece na tela e o `npm run ui` acusa, em vez de sumir calada.
 * @param {string} key
 * @param {Object<string, string|number>} [vars]
 * @returns {string}
 */
export function t(key, vars = {}) {
  const s = DICT[lang][key];
  if (s === undefined) return key;
  return s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

/** Registra uma função que refaz os textos montados pelo JS quando o idioma muda. */
export function onLangChange(fn) { listeners.push(fn); }

/** Preenche os textos fixos do HTML a partir dos atributos data-i18n*. */
function applyStatic() {
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  document.title = t('app.title');
  document.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n); });
  document.querySelectorAll('[data-i18n-tip]').forEach(e => setTip(e, t(e.dataset.i18nTip)));
  document.querySelectorAll('[data-i18n-ph]').forEach(e => { e.placeholder = t(e.dataset.i18nPh); });
  document.querySelectorAll('[data-lang]').forEach(b => {
    b.setAttribute('aria-pressed', b.dataset.lang === lang ? 'true' : 'false');
  });
}

/** Troca o idioma na hora, sem redesenhar a arte, e lembra a escolha neste navegador. */
export function setLang(next) {
  if (!LANGS.includes(next)) return;
  lang = next;
  try { localStorage.setItem(STORE_KEY, next); } catch (e) { /* navegador sem armazenamento: vale só nesta visita */ }
  applyStatic();
  listeners.forEach(fn => fn());
}

/** Lê o idioma lembrado (primeira visita: português) e preenche os textos fixos. */
export function initLang() {
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (LANGS.includes(saved)) lang = saved;
  } catch (e) { /* idem */ }
  applyStatic();
}
