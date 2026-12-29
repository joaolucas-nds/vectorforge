// Gerado a partir de vectorforge.html v0.2.0 (F3 esbuild) — corpo das funções preservado 1:1.

import { state, palette, canvasBg, usesText, withSnapshot } from './state.js';
import { t } from './i18n.js';
import { setTip } from './tips.js';
import { paintSections, paintNotes, strokeName } from './panels.js';
import { syncAddress } from './link.js';
import { repeatArt, lastRepeat, parseRep } from './repeat.js';
import { strokeArt, GAP } from './stroke.js';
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
import { variationSnapshots, applySnapshot, recordHistory, locks } from './explore.js';

/**
 * Desenho cru de um estilo/tipo, sem traço nem cópias. Os geradores de página inteira leem o tamanho do `state`.
 * @returns {string} elementos SVG
 */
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

/**
 * O desenho do `state` atual numa caixa qualquer: com texto (Texto → Forma) ou do gerador do tipo, já com
 * o estilo do traço e o tremido. É o caminho único do desenho principal, das miniaturas e do ornamento
 * feito à mão.
 */
export function drawArt(cx, cy, sz, sw = state.sw, tiny = false) {
  const s = state;
  const art = usesText(s) ? genTextShape(cx, cy, sz, s.text.trim(), s.font, sw)
    : generateContent(s.style, s.type, cx, cy, sz, s.comp, s.sym, s.seed, palette(), sw, s.fill);
  return strokeArt(art, { line: s.line, wob: s.wob, sw, bg: canvasBg(), seed: s.seed, w: s.w, h: s.h, tiny });
}
/** O mesmo, centrado, do tamanho do canvas e com as cópias do «Repetir». */
export const drawFull = (sw = state.sw, tiny = false) => repeatArt(k => drawArt(state.w / 2, state.h / 2, Math.min(state.w, state.h) * 0.46, k, tiny), state.rep, state.w, state.h, sw);

/**
 * Miniatura de um retrato, no canvas e nas cores DELE, reduzida pelo viewBox (FIX-007), com traço
 * mínimo para não sumir.
 */
export function thumbSvg(s) {
  return withSnapshot(s, () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s.w} ${s.h}" aria-hidden="true"><rect class="bg-rect" width="${s.w}" height="${s.h}" fill="${canvasBg()}"/>${drawFull(Math.max(s.sw, Math.min(s.w, s.h) / 130), true)}</svg>`);
}

/** Endereço de imagem de um retrato: SVG, ou os pixels quando é pixel art. */
function thumbSrc(s, svg) {
  if (s.mode !== 'pixel') return 'data:image/svg+xml,' + encodeURIComponent(svg ?? thumbSvg(s));
  const c = document.createElement('canvas');
  withSnapshot(s, () => genPixelArt(c));
  return c.toDataURL() || '';
}

/**
 * Põe a miniatura de um retrato num botão, como imagem: um tipo pesado chega a 120 KB de SVG, e uma
 * fileira deles vivos na página pesa em cada clique.
 * @param {string} [svg] - thumbSvg(s), se já foi feito
 */
export function paintThumb(button, s, svg) {
  const img = document.createElement('img');
  img.alt = '';
  img.src = thumbSrc(s, svg);
  img.style.aspectRatio = `${s.w} / ${s.h}`;
  img.style[s.w >= s.h ? 'width' : 'height'] = '100%';
  button.replaceChildren(img);
}

/**
 * Redesenha a partir do `state`. Só os sliders são relidos da tela (o Surprise e o histórico escrevem
 * neles em unidades inteiras); seed e canvas vêm do `state`, para um campo digitado pela metade não
 * entrar no desenho.
 */
export function doGen() {
  state.sketches = 0;
  setStatus('st.working');
  state.comp = +document.getElementById('s-comp').value / 100;
  state.sym  = +document.getElementById('s-sym').value / 100;
  state.sw   = +document.getElementById('s-sw').value / 10;
  state.fill = +document.getElementById('s-fill').value / 100;
  state.wob  = +document.getElementById('s-wob').value / 100;

  if (state.mode === 'pixel') {
    genPixelArt();
    document.getElementById('main-svg').style.display = 'none';
    document.getElementById('px-canvas').style.display = 'block';
  } else {
    const svgMarkup = `<svg id="main-svg" xmlns="http://www.w3.org/2000/svg" width="${state.w}" height="${state.h}" viewBox="0 0 ${state.w} ${state.h}">
  <rect class="bg-rect" width="${state.w}" height="${state.h}" fill="${canvasBg()}"/>
  ${drawFull()}
</svg>`;
    state.copies = lastRepeat.drawn;
    document.getElementById('main-svg').outerHTML = svgMarkup;
  }
  // Depois que o navegador troca o elemento (Armadilhas 1 e 2 do CONTEXT).
  setTimeout(() => {
    fitToView();
    generateVariations();
    updateInfo();
    if (state.mode === 'pixel') setStatus('st.pixel', { w: state.w, h: state.h });
    else setStatus('st.done');
  }, 20);
}

/** Sorteia outro seed sem passar pelo histórico. Os botões usam newSeed() (explore.js). */
export function doGenRandom() {
  state.seed = Math.ceil(Math.random() * 999);
  document.getElementById('s-seed').value = state.seed;
  doGen();
}

/** SVG da miniatura do estado atual (`state.vars[0]`), para o histórico não desenhá-la de novo. */
export let currentThumb = '';

/**
 * Troca a cor de fundo do que está na tela, sem redesenhar: o retângulo e o miolo do traço duplo, no
 * desenho e nas miniaturas. Redesenhar apagaria os ornamentos feitos à mão.
 */
export function repaintBg() {
  const bg = canvasBg();
  document.querySelectorAll('#main-svg rect.bg-rect, #var-grid rect.bg-rect').forEach(r => r.setAttribute('fill', bg));
  document.querySelectorAll(`#main-svg .${GAP}, #var-grid .${GAP}`).forEach(e => e.setAttribute('stroke', bg));
  if (state.vars[0]?.mode === 'vector') currentThumb = document.getElementById('vt0').innerHTML; // senão o histórico guardaria o fundo de antes (FIX-010)
}

/** Miniaturas «Parecidos com este»: a 0 é o estado atual; as outras, ±20 e seed novo (DEC-015). */
export function generateVariations() {
  variationSnapshots().forEach((v, i) => {
    const el = document.getElementById('vt' + i);
    state.vars[i] = v;
    if (v.mode === 'pixel') { paintThumb(el, v); return; }
    const svg = thumbSvg(v);
    if (i === 0) currentThumb = svg;
    el.innerHTML = svg;
  });
  titleVariations();
}

/** Dica de cada miniatura, no idioma atual. */
export function titleVariations() {
  state.vars.forEach((v, i) => {
    if (!v) return;
    setTip(document.getElementById('vt' + i), i === 0 ? t('var.current')
      : t('var.like', { comp: Math.round(v.comp * 100), sym: Math.round(v.sym * 100), seed: v.seed }));
  });
}

/** Adota a miniatura i de «Parecidos com este». */
export function applyVar(i) {
  const v = state.vars[i];
  if (!v) return;
  // A escolhida vira a nova base: as variações se recalculam em volta dela.
  applySnapshot(v);
  doGen();
  recordHistory();
}

/** Nome legível de um estilo/tipo, com o arranjo e o traço se fogem do padrão, no idioma atual. */
export const artName = s => `${t('style.' + s.style)} / ${t('type.' + s.type)}${s.mode === 'pixel' ? '' : (s.rep === 'none' ? '' : ' · ' + repName(s.rep)) + strokeName(s)}`;
/** «anel ×6» */
function repName(rep) { const { kind, n } = parseRep(rep); return `${t('rep.' + kind).toLowerCase()} ×${n}`; }

/** O que está à vista na barra do desenho, e os resumos das seções recolhidas. */
export function updateInfo() {
  const n = document.querySelectorAll('#main-svg :is(path, circle, line, rect, ellipse, polygon):not(.' + GAP + ')').length;
  document.getElementById('crumb').textContent = artName(state);
  document.getElementById('meta').textContent = t('info.meta', { seed: state.seed, w: state.w, h: state.h, n });
  paintSections(locks);
  paintNotes();
  syncAddress();
}

let lastStatus = null;
/**
 * Mensagem da barra do desenho, por chave do dicionário. Guarda a última para refazê-la quando o
 * idioma muda.
 * @param {string} key
 * @param {Object<string, string|number>} [vars]
 */
export function setStatus(key, vars = {}) {
  lastStatus = [key, vars];
  document.querySelector('#tb-status span').textContent = t(key, vars);
}
/** Reescreve a última mensagem no idioma atual. */
export function refreshStatus() { if (lastStatus) setStatus(...lastStatus); }
