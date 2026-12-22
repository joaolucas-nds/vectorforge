// Gerado a partir de vectorforge.html v0.2.0 (F3 esbuild) — corpo das funções preservado 1:1.

import { state, PALETTES, canvasBg } from './state.js';
import { t } from './i18n.js';
import { mkRand, snoiseSetSeed } from './utils.js';
import { fitToView, updateGrid } from './view.js';
import { genADMedallion, genADFrame, genADCorner, genADOrn } from '../generators/artdeco.js';
import { genBQMedallion, genBQFrame, genBQCartouche, genBQSwag, genBQAcanthus } from '../generators/baroque.js';
import { genMandala, genGeoFrame, genGeoStar, genGeoSymbol } from '../generators/geometric.js';
import { genVicMedallion, genVicFrame, genVicWreath } from '../generators/victorian.js';
import { genCelticKnot, genCelticCross, genCelticKnotwork, genCelticBorder, genCelticMedallion, genCelticSpiral } from '../generators/celtic.js';
import { genIslamicStar, genArabesque, genIslamicBorder, genIslamicMedallion } from '../generators/islamic.js';
import { genMinimalSymbol, genMinLine, genMinGrid, genMinCircles, genGlyph } from '../generators/minimal.js';
import { genOrganicLeaf, genOrganicSpiral, genOrganicBranch, genOrganicFlower, genOrganicMandala, genWave, genPhyllotaxis, genFlowField } from '../generators/organic.js';
import { genDivider, genPattern, genPixelArt, genTextShape } from '../generators/generic.js';
import { genLSysTree, genLSysKoch, genLSysDragon } from '../generators/botanical.js';
import { variationSnapshots, applySnapshot, recordHistory } from './explore.js';

export function generateContent(style, type, cx, cy, sz, comp, sym, seed, pal, sw, fillOp) {
  snoiseSetSeed(seed); // sincroniza tabela de permutação com o seed atual
  const rnd = mkRand(seed);
  const n = Math.round(4 + sym * 12);
  const layers = 2 + Math.round(comp * 6);
  const color = { stroke: pal.stroke, fill: pal.fill, fill2: pal.fill2 };

  const SO = `fill="none" stroke="${color.stroke}" stroke-width="${sw}"`;
  const FG = `fill="${color.fill}" stroke="${color.fill}" stroke-width="${sw * 0.3}" fill-opacity="${fillOp}"`;
  const FG2 = `fill="${color.fill2}" stroke="${color.stroke}" stroke-width="${sw * 0.5}" fill-opacity="${Math.min(fillOp + 0.3, 1)}"`;

  const generators = {
    artdeco: {
      medallion: () => genADMedallion(cx, cy, sz, n, layers, comp, rnd, SO, FG, FG2, sw),
      frame:     () => genADFrame(0, 0, state.w, state.h, comp, n, rnd, SO, FG, sw, true),
      divider:   () => genDivider(0, cy, state.w, comp, sym, rnd, SO, FG, sw, 'artdeco'),
      corner:    () => genADCorner(cx - sz * 0.5, cy - sz * 0.5, sz, comp, rnd, SO, FG, sw),
      pattern:   () => genPattern(0, 0, state.w, state.h, comp, sym, rnd, SO, FG, sw, 'artdeco'),
      ornament:  () => genADOrn(cx, cy, sz, comp, sym, rnd, SO, FG, FG2, sw),
    },
    baroque: {
      medallion: () => genBQMedallion(cx, cy, sz, layers, comp, sym, rnd, SO, FG, FG2, sw),
      frame:     () => genBQFrame(0, 0, state.w, state.h, comp, rnd, SO, FG, sw),
      divider:   () => genDivider(0, cy, state.w, comp, sym, rnd, SO, FG, sw, 'baroque'),
      cartouche: () => genBQCartouche(cx, cy, sz, comp, rnd, SO, FG, FG2, sw),
      swag:      () => genBQSwag(0, cy, state.w, comp, rnd, SO, FG, sw),
      acanthus:  () => genBQAcanthus(cx, cy, sz, comp, sym, rnd, SO, FG, sw),
    },
    geometric: {
      mandala:      () => genMandala(cx, cy, sz, n, layers, comp, rnd, SO, FG, FG2, sw, true),
      frame:        () => genGeoFrame(0, 0, state.w, state.h, comp, sym, rnd, SO, FG, sw),
      divider:      () => genDivider(0, cy, state.w, comp, sym, rnd, SO, FG, sw, 'geo'),
      tessellation: () => genPattern(0, 0, state.w, state.h, comp, sym, rnd, SO, FG, sw, 'geo'),
      star:         () => genGeoStar(cx, cy, sz, n, layers, comp, rnd, SO, FG, FG2, sw),
      symbol:       () => genGeoSymbol(cx, cy, sz, comp, sym, rnd, SO, FG, FG2, sw),
    },
    victorian: {
      medallion: () => genVicMedallion(cx, cy, sz, layers, comp, sym, rnd, SO, FG, FG2, sw),
      frame:     () => genVicFrame(0, 0, state.w, state.h, comp, rnd, SO, FG, sw),
      divider:   () => genDivider(0, cy, state.w, comp, sym, rnd, SO, FG, sw, 'victorian'),
      flourish:  () => genBQAcanthus(cx, cy, sz, comp, sym, rnd, SO, FG, sw, 'victorian'),
      wreath:    () => genVicWreath(cx, cy, sz, comp, sym, rnd, SO, FG, FG2, sw),
      cartouche: () => genBQCartouche(cx, cy, sz, comp, rnd, SO, FG, FG2, sw, 'victorian'),
    },
    celtic: {
      knot:     () => genCelticKnot(cx, cy, sz, n, comp, rnd, SO, FG, sw),
      border:   () => genCelticBorder(0, 0, state.w, state.h, comp, sym, rnd, SO, FG, sw),
      medallion:() => genCelticMedallion(cx, cy, sz, comp, sym, rnd, SO, FG, FG2, sw),
      cross:    () => genCelticCross(cx, cy, sz, comp, rnd, SO, FG, FG2, sw),
      knotwork: () => genCelticKnotwork(cx, cy, sz, comp, sym, rnd, SO, FG, sw),
      spiral:   () => genCelticSpiral(cx, cy, sz, comp, sym, rnd, SO, FG, sw),
    },
    islamic: {
      star:      () => genIslamicStar(cx, cy, sz, n, comp, rnd, SO, FG, FG2, sw),
      girih:     () => genPattern(0, 0, state.w, state.h, comp, sym, rnd, SO, FG, sw, 'girih'),
      arabesque: () => genArabesque(cx, cy, sz, comp, sym, rnd, SO, FG, sw),
      border:    () => genIslamicBorder(0, 0, state.w, state.h, comp, sym, rnd, SO, FG, sw),
      medallion: () => genIslamicMedallion(cx, cy, sz, comp, sym, rnd, SO, FG, FG2, sw),
      pattern:   () => genPattern(0, 0, state.w, state.h, comp, sym, rnd, SO, FG, sw, 'islamic'),
    },
    minimal: {
      symbol:  () => genMinimalSymbol(cx, cy, sz, comp, sym, rnd, SO, FG, sw),
      line:    () => genMinLine(0, cy, state.w, state.h, comp, sym, rnd, SO, FG, sw),
      grid:    () => genMinGrid(0, 0, state.w, state.h, comp, rnd, SO, FG, sw),
      circle:  () => genMinCircles(cx, cy, sz, comp, rnd, SO, FG, sw),
      mark:    () => genMinimalSymbol(cx, cy, sz * 0.7, comp * 0.5, sym, rnd, SO, FG, sw, 'mark'),
      glyph:   () => genGlyph(cx, cy, sz, comp, sym, rnd, SO, FG, sw),
    },
    organic: {
    leaf:         () => genOrganicLeaf(cx, cy, sz, comp, sym, rnd, SO, FG, sw),
    spiral:       () => genOrganicSpiral(cx, cy, sz, comp, rnd, SO, FG, sw),
    branch:       () => genOrganicBranch(cx, cy, sz, comp, rnd, SO, FG, sw),
    flower:       () => genOrganicFlower(cx, cy, sz, n, comp, rnd, SO, FG, FG2, sw),
    mandala:      () => genOrganicMandala(cx, cy, sz, comp, sym, rnd, SO, FG, FG2, sw),
    phyllotaxis:  () => genPhyllotaxis(cx, cy, sz, comp, sym, rnd, SO, FG, FG2, sw),
    flow:         () => genFlowField(cx, cy, sz, comp, sym, rnd, SO, FG, sw),
      wave:    () => genWave(0, cy, state.w, state.h, comp, rnd, SO, FG, sw),
    },
    botanical: {
      tree:   () => genLSysTree(cx, cy, sz, comp, sym, rnd, SO, FG, sw),
      koch:   () => genLSysKoch(cx, cy, sz, comp, sym, rnd, SO, FG, sw),
      dragon: () => genLSysDragon(cx, cy, sz, comp, sym, rnd, SO, FG, sw),
    },
  };

  const gen = generators[style] && generators[style][type];
  if (gen) return gen();

  // fallback
  return genMandala(cx, cy, sz, n, layers, comp, rnd, SO, FG, FG2, sw);
}

/** Tipos em que o texto do Texto → Forma vira o desenho. */
const TEXT_TYPES = ['glyph', 'symbol', 'mark'];

/**
 * Desenho completo de um snapshot no canvas atual — o mesmo caminho para o desenho principal e para
 * as miniaturas, texto incluído. As miniaturas passam `sw` maior, para o traço não sumir reduzido.
 * @param {object} s - snapshot (ver explore.js)
 * @param {number} [sw] - espessura do traço (a do snapshot, por padrão)
 */
function renderSnapshot(s, sw = s.sw) {
  const cx = state.w / 2, cy = state.h / 2, sz = Math.min(state.w, state.h) * 0.46;
  const pal = PALETTES[s.pal];
  if (TEXT_TYPES.includes(s.type) && document.getElementById('tv-ta').value.trim()) {
    // FIX-005: o traço vinha vazio, e os anéis sem `fill="none"` nasciam como um disco preto sobre a palavra.
    const SO = `fill="none" stroke="${pal.stroke}" stroke-width="${sw}"`;
    return genTextShape(cx, cy, sz, s.comp, s.sym, mkRand(s.seed), SO, '', sw);
  }
  return generateContent(s.style, s.type, cx, cy, sz, s.comp, s.sym, s.seed, pal, sw, s.fill);
}

export function doGen() {
  const btn = document.getElementById('gen-btn');
  btn.disabled = true;
  setStatus('st.working');

  const cw = +(document.getElementById('cw').value);
  const ch = +(document.getElementById('ch').value);
  state.w = cw || 400;
  state.h = ch || 400;
  state.comp  = +document.getElementById('s-comp').value / 100;
  state.sym   = +document.getElementById('s-sym').value / 100;
  state.sw    = +document.getElementById('s-sw').value / 10;
  state.fill  = +document.getElementById('s-fill').value / 100;
  state.seed  = +document.getElementById('s-seed').value;

  if (state.mode === 'pixel') {
    genPixelArt();
    document.getElementById('main-svg').style.display = 'none';
    document.getElementById('px-canvas').style.display = 'block';
    setStatus('st.pixel', { w: state.w, h: state.h });
    btn.disabled = false;
    fitToView();
    return;
  }

  const content = renderSnapshot(state);

  const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" width="${state.w}" height="${state.h}" viewBox="0 0 ${state.w} ${state.h}">
  <rect class="bg-rect" width="${state.w}" height="${state.h}" fill="${canvasBg()}"/>
  ${content}
</svg>`;

  document.getElementById('main-svg').outerHTML = svgMarkup.replace('<svg ', '<svg id="main-svg" ');
  // Re-get after replacing
  setTimeout(() => {
    const newSvg = document.querySelector('#svg-holder svg');
    if (newSvg) newSvg.id = 'main-svg';
    fitToView();
    generateVariations();
    updateInfo();
    setStatus('st.done', { what: () => `${t('style.' + state.style)} / ${t('type.' + state.type)}` });
    btn.disabled = false;
  }, 20);
}

export function doGenRandom() {
  // FIX-001: sorteia seed novo a cada click — o botão ↻ deixa de ser idempotente
  state.seed = Math.ceil(Math.random() * 999);
  document.getElementById('s-seed').value = state.seed;
  document.getElementById('sv-seed').textContent = state.seed;
  doGen();
}
export function generateVariations() {
  // Variações «Like this» (DEC-015): a 0 é o estado atual; as outras 3 mexem Complexity/Symmetry
  // ±20 pontos e trocam o seed (respeitando os cadeados). Antes eram só seed +111/+222/+333.
  const snaps = variationSnapshots();
  // FIX-007: a miniatura desenha no canvas de verdade e reduz pelo viewBox. Antes desenhava em 60×60,
  // e os 18 tipos que ocupam a página (molduras, divisores, padrões…) mostravam só um recorte, às vezes vazio.
  const minSw = Math.min(state.w, state.h) / 130;

  for (let i = 0; i < 4; i++) {
    const v = snaps[i];
    const c = renderSnapshot(v, Math.max(v.sw, minSw));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${state.w} ${state.h}"><rect class="bg-rect" width="${state.w}" height="${state.h}" fill="${canvasBg(v.pal)}"/>${c}</svg>`;
    state.vars[i] = svg;
    state.vars[i + '_snap'] = v;
    const el = document.getElementById('vt' + i);
    el.innerHTML = svg;
    el.className = 'vthumb' + (i === state.activeVar ? ' active' : '');
  }
  titleVariations();
}

/** Dica de cada miniatura, no idioma atual. */
export function titleVariations() {
  for (let i = 0; i < 4; i++) {
    const v = state.vars[i + '_snap'];
    if (!v) continue;
    document.getElementById('vt' + i).title = i === 0 ? t('var.current')
      : t('var.like', { comp: Math.round(v.comp * 100), sym: Math.round(v.sym * 100), seed: v.seed });
  }
}

export function applyVar(i) {
  const v = state.vars[i + '_snap'];
  if (!v) return;
  // A escolhida vira a nova base: as variações se recalculam em volta dela, então o destaque volta à 0.
  state.activeVar = 0;
  applySnapshot(v);
  doGen();
  recordHistory();
}

export function updateInfo() {
  const el = document.getElementById('info-box');
  const approxPaths = document.querySelectorAll('#main-svg path, #main-svg circle, #main-svg line, #main-svg rect, #main-svg ellipse, #main-svg polygon').length;
  el.innerHTML = `<b>${t('info.style')}</b> ${t('style.' + state.style)}<br><b>${t('info.type')}</b> ${t('type.' + state.type)}<br><b>${t('info.canvas')}</b> ${state.w}×${state.h}<br><b>${t('info.pal')}</b> ${t('pal.' + PALETTES[state.pal].id).replace('&', '&amp;')}<br><b>${t('info.els')}</b> ~${approxPaths}<br><b>${t('info.seed')}</b> ${state.seed}`;
}

let lastStatus = null;
/**
 * Mensagem da barra de status, por chave do dicionário. Guarda a última para refazê-la quando o
 * idioma muda; por isso uma variável que também se traduz (o nome do tipo) vem como função.
 * @param {string} key
 * @param {Object<string, string|number|(() => string)>} [vars]
 */
export function setStatus(key, vars = {}) {
  lastStatus = [key, vars];
  const now = Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, typeof v === 'function' ? v() : v]));
  document.querySelector('#tb-status span').textContent = t(key, now);
}
/** Reescreve a última mensagem no idioma atual. */
export function refreshStatus() { if (lastStatus) setStatus(...lastStatus); }
