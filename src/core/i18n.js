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
    'area.controls': 'Controles', 'area.tabs': 'Painéis', 'area.view': 'Visualização', 'area.export': 'Exportar',
    'act.history': 'Desfazer e refazer', 'act.undo': 'Desfazer (Ctrl+Z)', 'act.redo': 'Refazer (Ctrl+Shift+Z)',
    'act.newSeed': 'Novo seed', 'act.newSeed.tip': 'Mesmos ajustes, outro sorteio (R)',
    'act.surprise': 'Surpreender', 'act.surprise.tip': 'Sorteia tudo o que não estiver travado (Espaço)',
    'key.space': 'Espaço',
    'sec.style': 'Estilo e tipo', 'sec.shape': 'Forma', 'sec.stroke': 'Traço e preenchimento', 'sec.color': 'Cor',
    'sec.canvas': 'Canvas', 'sec.text': 'Texto → Forma',
    'style.count': 'Estilo · {n}', 'type.count': 'Tipo · {n} neste estilo',
    'par.comp': 'Complexidade', 'par.comp.tip': 'Densidade: mais camadas, pétalas e detalhes',
    'par.sym': 'Simetria', 'par.sym.tip': 'Número de eixos e repetições em volta do centro',
    'par.rep': 'Repetir', 'par.rep.tip': 'Arruma cópias do desenho no canvas, em qualquer tipo', 'par.copies': 'Cópias', 'par.copies.tip': 'Quantas vezes o desenho aparece',
    'rep.none': 'Não', 'rep.mirror': 'Espelho', 'rep.spin': 'Giro', 'rep.ring': 'Anel', 'rep.grid': 'Grade',
    'rep.fewer': 'Saíram {n} cópias: mais que isso deixaria este desenho pesado demais.',
    'par.sw': 'Espessura do traço', 'par.sw.tip': 'Largura da linha, em px a 100% de zoom',
    'par.line': 'Estilo do traço', 'par.line.tip': 'Como a linha é desenhada, em qualquer tipo', 'par.wob': 'Tremido', 'par.wob.tip': 'Entorta a linha, como feita à mão; combina com qualquer estilo',
    'line.solid': 'Contínuo', 'line.dashed': 'Tracejado', 'line.dotted': 'Pontilhado', 'line.double': 'Duplo', 'line.wobText': 'As letras não tremem; só o anel em volta.',
    'par.fill': 'Preenchimento', 'par.fill.tip': 'Opacidade da cor de acento nas áreas fechadas',
    'par.seed': 'Seed', 'par.seed.tip': 'O sorteio por trás do desenho: mesmo seed, mesmo desenho',
    'par.style': 'Estilo', 'par.type': 'Tipo', 'par.pal': 'Paleta',
    'canvas.w': 'Largura', 'canvas.h': 'Altura',
    'lock.on': 'Travado — Surpreender não muda: {name}', 'lock.off': 'Destravado — Surpreender pode mudar: {name}',
    'lock.all': 'Tudo está travado — nada para sortear.', 'lock.release': 'Destravar tudo',
    'inert.type': '{name} não muda nada no tipo {type}.', 'inert.text': '{name} não age quando o texto é o desenho.', 'inert.pixel': '{name} não age no pixel art.',
    'inert.sym': '{name} não muda nada no tipo {type}. Para repetir o desenho, use Repetir, abaixo.',
    'inert.style': 'No pixel art, estilo e tipo não mudam o desenho.',
    'lock.count': '{n} travados nesta seção',
    'text.ignored': 'O tipo {type} não usa o texto. Ele aparece em: {list}.', 'text.ignoredPixel': 'O pixel art não usa o texto.', 'text.show': 'Mostrar como glifo',
    'text.ph': 'ex.: AURA, ☽, OM…', 'text.hint': 'só em glifo, símbolo e marca', 'text.font': 'Fonte do texto',
    'font.serif': 'Serifa', 'font.sans-serif': 'Sem serifa', 'font.monospace': 'Mono', 'font.cursive': 'Cursiva', 'font.fantasy': 'Fantasia',
    'view.out': 'Diminuir zoom', 'view.in': 'Aumentar zoom', 'view.fit': 'Ajustar à tela',
    'view.grid': 'Grade', 'view.draw': 'Desenhar à mão',
    'bg.palette': 'Fundo: cor da paleta — clique para branco', 'bg.white': 'Fundo: branco — clique para preto', 'bg.dark': 'Fundo: preto — clique para a cor da paleta',
    'exp.title': 'Exportar', 'exp.svg': 'Baixar SVG', 'exp.png': 'PNG', 'exp.scale': 'Resolução do PNG', 'exp.size': 'PNG de {w} × {h} px',
    'exp.copy': 'Copiar código SVG',
    'link.copy': 'Copiar link deste desenho', 'link.note': 'Quem abrir o link vê este desenho.',
    'link.copied': 'Link copiado. Quem abrir vê este desenho.', 'link.copiedSketch': 'Link copiado, sem os ornamentos feitos à mão: eles não cabem num link.',
    'link.copyFail': 'O navegador não deixou copiar. O link está na barra de endereço.',
    'link.bad': 'Parte do link não pôde ser lida; o que faltou ficou no padrão.', 'link.rev': 'Este desenho foi salvo em outra versão do VectorForge e pode ter mudado.',
    'fav.title': 'Favoritos', 'fav.count': '{n} salvos', 'fav.one': '1 salvo', 'fav.save': 'Salvar este', 'fav.empty': 'Salve um desenho para voltar a ele depois.',
    'fav.note': 'Ficam só neste navegador.', 'fav.export': 'Exportar', 'fav.export.tip': 'Baixar a lista em .json', 'fav.import': 'Importar', 'fav.import.tip': 'Juntar a lista de um .json',
    'fav.open': 'Abrir {name}', 'fav.remove': 'Remover {name}',
    'fav.saved': 'Salvo nos favoritos.', 'fav.savedSketch': 'Salvo, sem os ornamentos feitos à mão.', 'fav.dup': 'Este desenho já está nos favoritos.',
    'fav.removed': 'Favorito removido.', 'act.undoShort': 'Desfazer', 'fav.full': 'A lista chegou a {n}. Remova algum ou exporte antes de salvar.',
    'fav.none': 'Não há favoritos para exportar.', 'fav.badFile': 'Este arquivo não tem favoritos do VectorForge.',
    'fav.imported': 'Importados: {n}. Já estavam na lista: {dup}.', 'fav.importedPart': 'Importados: {n}. O resto não coube: a lista vai até {max}.',
    'fav.noStore': 'O navegador não deixou gravar: os favoritos valem só até fechar esta aba.',
    'vars.title': 'Parecidos com este', 'vars.hint': 'ajustes ±20, seed novo',
    'hist.title': 'Histórico', 'hist.hint': 'clique para voltar · Ctrl+Z', 'hist.item': '{what} · seed {seed} · {w}×{h}',
    'var.current': 'Atual', 'var.like': 'Parecido — complexidade {comp} · simetria {sym} · seed {seed}',
    'info.meta': 'seed {seed} · {w}×{h} · ~{n} elementos',
    'st.ready': 'Pronto', 'st.working': 'Gerando…', 'st.done': 'Pronto',
    'st.pixel': 'Pixel art · {w}×{h}',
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
    'pal.custom': 'Aleatória', 'pal.shuffle': 'Paleta aleatória', 'pal.shuffle.tip': 'Cores que combinam, com contraste garantido entre traço e fundo',
    'pal.noir': 'Noir & Gold', 'pal.midnight': 'Midnight', 'pal.sepia': 'Sépia', 'pal.cobalt': 'Cobalto',
    'pal.forest': 'Floresta', 'pal.crimson': 'Carmim', 'pal.lilac': 'Lilás', 'pal.copper': 'Cobre',
  },
  en: {
    'app.title': 'VectorForge — Procedural Art Generator',
    'lang.group': 'Language', 'lang.pt': 'Português', 'lang.en': 'English',
    'mode.group': 'Mode', 'mode.vector': 'Vector', 'mode.pixel': 'Pixel art',
    'area.controls': 'Controls', 'area.tabs': 'Panels', 'area.view': 'View', 'area.export': 'Export',
    'act.history': 'Undo and redo', 'act.undo': 'Undo (Ctrl+Z)', 'act.redo': 'Redo (Ctrl+Shift+Z)',
    'act.newSeed': 'New seed', 'act.newSeed.tip': 'Same settings, new seed (R)',
    'act.surprise': 'Surprise', 'act.surprise.tip': 'Randomize everything that is not locked (Space)',
    'key.space': 'Space',
    'sec.style': 'Style and type', 'sec.shape': 'Shape', 'sec.stroke': 'Stroke and fill', 'sec.color': 'Color',
    'sec.canvas': 'Canvas', 'sec.text': 'Text → Form',
    'style.count': 'Style · {n}', 'type.count': 'Type · {n} in this style',
    'par.comp': 'Complexity', 'par.comp.tip': 'Density: more layers, petals and details',
    'par.sym': 'Symmetry', 'par.sym.tip': 'Number of axes and repeats around the center',
    'par.rep': 'Repeat', 'par.rep.tip': 'Arranges copies of the artwork on the canvas, in any type', 'par.copies': 'Copies', 'par.copies.tip': 'How many times the artwork appears',
    'rep.none': 'Off', 'rep.mirror': 'Mirror', 'rep.spin': 'Spin', 'rep.ring': 'Ring', 'rep.grid': 'Grid',
    'rep.fewer': 'Drawn with {n} copies: more would make this artwork too heavy.',
    'par.sw': 'Stroke width', 'par.sw.tip': 'Line width, in px at 100% zoom',
    'par.line': 'Stroke style', 'par.line.tip': 'How the line is drawn, in any type', 'par.wob': 'Wobble', 'par.wob.tip': 'Bends the line, as if drawn by hand; works with any style',
    'line.solid': 'Solid', 'line.dashed': 'Dashed', 'line.dotted': 'Dotted', 'line.double': 'Double', 'line.wobText': 'The letters do not wobble; only the ring around them.',
    'par.fill': 'Fill', 'par.fill.tip': 'Accent color opacity in closed areas',
    'par.seed': 'Seed', 'par.seed.tip': 'The draw behind the artwork: same seed, same artwork',
    'par.style': 'Style', 'par.type': 'Type', 'par.pal': 'Palette',
    'canvas.w': 'Width', 'canvas.h': 'Height',
    'lock.on': 'Locked — Surprise keeps: {name}', 'lock.off': 'Unlocked — Surprise may change: {name}',
    'lock.all': 'Everything is locked — nothing to randomize.', 'lock.release': 'Unlock all',
    'inert.type': '{name} changes nothing in type {type}.', 'inert.text': '{name} has no effect when the text is the artwork.', 'inert.pixel': '{name} has no effect in pixel art.',
    'inert.sym': '{name} changes nothing in type {type}. To repeat the artwork, use Repeat, below.',
    'inert.style': 'In pixel art, style and type do not change the artwork.',
    'lock.count': '{n} locked in this section',
    'text.ignored': 'Type {type} does not use the text. It shows in: {list}.', 'text.ignoredPixel': 'Pixel art does not use the text.', 'text.show': 'Show as glyph',
    'text.ph': 'e.g. AURA, ☽, OM…', 'text.hint': 'glyph, symbol and mark only', 'text.font': 'Text font',
    'font.serif': 'Serif', 'font.sans-serif': 'Sans', 'font.monospace': 'Mono', 'font.cursive': 'Cursive', 'font.fantasy': 'Fantasy',
    'view.out': 'Zoom out', 'view.in': 'Zoom in', 'view.fit': 'Fit to screen',
    'view.grid': 'Grid', 'view.draw': 'Draw by hand',
    'bg.palette': 'Background: palette color — click for white', 'bg.white': 'Background: white — click for black', 'bg.dark': 'Background: black — click for the palette color',
    'exp.title': 'Export', 'exp.svg': 'Download SVG', 'exp.png': 'PNG', 'exp.scale': 'PNG resolution', 'exp.size': 'PNG at {w} × {h} px',
    'exp.copy': 'Copy SVG code',
    'link.copy': 'Copy link to this artwork', 'link.note': 'Whoever opens the link sees this artwork.',
    'link.copied': 'Link copied. Whoever opens it sees this artwork.', 'link.copiedSketch': 'Link copied without the hand-drawn ornaments: they do not fit in a link.',
    'link.copyFail': 'The browser blocked copying. The link is in the address bar.',
    'link.bad': 'Part of the link could not be read; the missing part uses the defaults.', 'link.rev': 'This artwork was saved in another VectorForge version and may have changed.',
    'fav.title': 'Favorites', 'fav.count': '{n} saved', 'fav.one': '1 saved', 'fav.save': 'Save this one', 'fav.empty': 'Save an artwork to come back to it later.',
    'fav.note': 'Kept only in this browser.', 'fav.export': 'Export', 'fav.export.tip': 'Download the list as .json', 'fav.import': 'Import', 'fav.import.tip': 'Add the list from a .json',
    'fav.open': 'Open {name}', 'fav.remove': 'Remove {name}',
    'fav.saved': 'Saved to favorites.', 'fav.savedSketch': 'Saved without the hand-drawn ornaments.', 'fav.dup': 'This artwork is already in favorites.',
    'fav.removed': 'Favorite removed.', 'act.undoShort': 'Undo', 'fav.full': 'The list reached {n}. Remove one or export before saving.',
    'fav.none': 'No favorites to export.', 'fav.badFile': 'This file has no VectorForge favorites.',
    'fav.imported': 'Imported: {n}. Already in the list: {dup}.', 'fav.importedPart': 'Imported: {n}. The rest did not fit: the list holds {max}.',
    'fav.noStore': 'The browser blocked saving: favorites last only until this tab closes.',
    'vars.title': 'Like this', 'vars.hint': 'settings ±20, new seed',
    'hist.title': 'History', 'hist.hint': 'click to go back · Ctrl+Z', 'hist.item': '{what} · seed {seed} · {w}×{h}',
    'var.current': 'Current', 'var.like': 'Like this — complexity {comp} · symmetry {sym} · seed {seed}',
    'info.meta': 'seed {seed} · {w}×{h} · ~{n} elements',
    'st.ready': 'Ready', 'st.working': 'Generating…', 'st.done': 'Done',
    'st.pixel': 'Pixel art · {w}×{h}',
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
    'pal.custom': 'Random', 'pal.shuffle': 'Random palette', 'pal.shuffle.tip': 'Matching colors, with guaranteed contrast between stroke and background',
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
