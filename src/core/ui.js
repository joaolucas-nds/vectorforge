// src/core/ui.js
// Grades de escolha do painel (estilo, tipo, paleta, fonte, proporção) e os controles de valor.
// Escolha é sempre <button aria-pressed>: alcançável por teclado e legível por leitor de tela.

import { state, STYLES, TYPES_BY_STYLE, PALETTES, FONTS, palette } from './state.js';
import { t } from './i18n.js';
import { setTip } from './tips.js';
import { RATIOS, ratioName, paintPngSize } from './panels.js';
import { REP_KINDS, COPIES, parseRep, makeRep } from './repeat.js';
import { LINES } from './stroke.js';

const STYLE_ICONS = {
  ad:  '<polygon points="20,4 36,12 36,28 20,36 4,28 4,12" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="20" cy="20" r="5" fill="currentColor" opacity=".4"/><line x1="20" y1="4" x2="20" y2="8" stroke="currentColor"/><line x1="20" y1="32" x2="20" y2="36" stroke="currentColor"/>',
  bq:  '<path d="M20 4 C10 4 4 10 4 20 S10 36 20 36 36 30 36 20 30 4 20 4Z" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M20 10 C13 14 13 26 20 30 C27 26 27 14 20 10Z" fill="currentColor" opacity=".25"/>',
  geo: '<polygon points="20,4 36,14 36,26 20,36 4,26 4,14" fill="none" stroke="currentColor" stroke-width="1.2"/><polygon points="20,9 31,16 31,24 20,31 9,24 9,16" fill="none" stroke="currentColor" stroke-width="0.8"/>',
  vic: '<circle cx="20" cy="20" r="14" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="20" cy="20" r="8" fill="none" stroke="currentColor" stroke-width="0.8"/><path d="M20 6 L20 34 M6 20 L34 20" stroke="currentColor" stroke-width="0.6"/>',
  cel: '<path d="M20 8 C24 8 28 12 28 20 C28 28 24 32 20 32 C16 32 12 28 12 20 C12 12 16 8 20 8Z" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M14 14 C20 18 26 14 26 20 C26 26 20 22 14 26" fill="none" stroke="currentColor" stroke-width="0.8"/>',
  isl: '<path d="M20 4 L23.5 13 L33 13 L25 19 L28.5 29 L20 23 L11.5 29 L15 19 L7 13 L16.5 13 Z" fill="none" stroke="currentColor" stroke-width="1.2"/>',
  min: '<line x1="8" y1="20" x2="32" y2="20" stroke="currentColor" stroke-width="1.5"/><circle cx="20" cy="20" r="4" fill="currentColor"/>',
  org: '<path d="M20 34 C20 34 8 26 8 16 C8 10 14 6 20 12 C26 6 32 10 32 16 C32 26 20 34 20 34Z" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M20 34 L20 18" stroke="currentColor" stroke-width="0.8"/>',
  bot: '<path d="M20 34 L20 20" stroke="currentColor" stroke-width="1.4"/><path d="M20 24 L13 17 M20 24 L27 17 M20 17 L15 11 M20 17 L25 11" stroke="currentColor" stroke-width="1" fill="none"/><circle cx="13" cy="17" r="1.3" fill="currentColor"/><circle cx="27" cy="17" r="1.3" fill="currentColor"/><circle cx="15" cy="11" r="1.1" fill="currentColor"/><circle cx="25" cy="11" r="1.1" fill="currentColor"/>',
};

/**
 * Troca o conteúdo de uma grade sem perder o foco do teclado: refazer o HTML destrói o botão focado
 * e jogaria quem navega por Tab de volta ao começo da página.
 */
function refill(box, html) {
  const at = [...box.children].indexOf(document.activeElement);
  box.innerHTML = html;
  if (at >= 0) box.children[Math.min(at, box.children.length - 1)]?.focus();
}
const pressed = on => `aria-pressed="${on ? 'true' : 'false'}"`;

/** Botões de estilo. */
export function buildStyleGrid() {
  document.getElementById('style-label').textContent = t('style.count', { n: STYLES.length });
  refill(document.getElementById('style-grid'), STYLES.map(s => `
    <button class="stile" ${pressed(s.id === state.style)} data-style="${s.id}" onclick="selectStyle('${s.id}')"><svg viewBox="0 0 40 40" fill="none" aria-hidden="true">${STYLE_ICONS[s.icon]}</svg><span>${t('style.' + s.id)}</span></button>`).join(''));
}

/** Botões de tipo do estilo atual; se o tipo atual não é dele, passa ao primeiro. */
export function buildTypeChips() {
  const types = TYPES_BY_STYLE[state.style] || [];
  if (!types.includes(state.type)) state.type = types[0];
  document.getElementById('type-label').textContent = t('type.count', { n: types.length });
  refill(document.getElementById('type-wrap'), types.map(ty => `
    <button class="chip" ${pressed(ty === state.type)} data-type="${ty}" onclick="selectType('${ty}')">${t('type.' + ty)}</button>`).join(''));
}

let lastCustom = null; // última paleta própria: continua na fila, para dar para voltar a ela

/** Amostras de paleta (traço, acento e fundo, nessa ordem): as 8 prontas e, se houver, a própria. */
export function buildPalettes() {
  if (typeof state.pal === 'string') lastCustom = state.pal;
  const row = document.getElementById('pal-row');
  const all = [...PALETTES.keys(), ...(lastCustom ? [lastCustom] : [])];
  refill(row, all.map(i => {
    const p = palette(i);
    return `
    <button class="pal-swatch" ${pressed(i === state.pal)} data-pal="${p.id}" style="background:linear-gradient(135deg, ${p.stroke} 38%, ${p.fill} 38% 64%, ${p.bg} 64%)" onclick="selectPal(${typeof i === 'number' ? i : `'${i}'`})"></button>`;
  }).join(''));
  [...row.children].forEach((b, i) => setTip(b, t('pal.' + palette(all[i]).id)));
  document.getElementById('pal-label').textContent = t('pal.' + palette().id);
}

/** Botões de fonte do Texto → Forma. */
export function buildFontChips() {
  refill(document.getElementById('font-chips'), FONTS.map(f2 => `
    <button class="chip" ${pressed(f2 === state.font)} onclick="selectFont('${f2}')" style="font-family:${f2}">${t('font.' + f2)}</button>`).join(''));
}

let copies = COPIES.start; // número escolhido: continua valendo ao trocar de arranjo

/** Botões do «Repetir» e, nos arranjos que aceitam número, quantas cópias. */
export function buildRep() {
  const { kind, n } = parseRep(state.rep), counts = kind !== 'none' && kind !== 'mirror', el = document.getElementById('s-copies');
  if (counts) copies = n;
  refill(document.getElementById('rep-chips'), REP_KINDS.map(k => `
    <button class="chip" ${pressed(k === kind)} data-rep="${k}" onclick="selectRep('${k}')">${t('rep.' + k)}</button>`).join(''));
  document.getElementById('copies-row').hidden = !counts;
  el.value = copies;
  document.getElementById('sv-copies').textContent = copies;
  paintSlider(el);
}

/** Botões do «Estilo do traço». */
export function buildLine() {
  refill(document.getElementById('line-chips'), LINES.map(k => `
    <button class="chip" ${pressed(k === state.line)} data-line="${k}" onclick="selectLine('${k}')">${t('line.' + k)}</button>`).join(''));
}

/** Botões de proporção (aceso o que corresponde ao canvas atual) e o tamanho do PNG que vai sair. */
export function paintCanvasSize() {
  const now = ratioName();
  refill(document.getElementById('ratio-row'), RATIOS.map(([name, a, b]) => `
    <button class="chip" ${pressed(name === now)} onclick="setRatio(${a},${b})">${name}</button>`).join(''));
  paintPngSize();
}

/** Acompanha o valor na parte preenchida da barra (o Chrome não tem estilo próprio para ela). */
export function paintSlider(el) {
  el.style.setProperty('--p', (el.value - el.min) / (el.max - el.min) * 100 + '%');
}

/** Escolhe o estilo. Estas funções só mudam o `state` e os botões; quem redesenha é live() (main.js). */
export function selectStyle(id) {
  state.style = id;
  buildStyleGrid();
  buildTypeChips();
}
/** Escolhe o tipo. */
export function selectType(ty) {
  state.type = ty;
  buildTypeChips();
}
/** Escolhe a paleta: índice das prontas ou texto da própria. */
export function selectPal(i) {
  state.pal = i;
  buildPalettes();
}
/** Escolhe o arranjo do «Repetir», com o número de cópias em uso. */
export function selectRep(kind) {
  state.rep = makeRep(kind, copies);
  buildRep();
}
/** Escolhe o estilo do traço. */
export function selectLine(line) {
  state.line = line;
  buildLine();
}
/** Escolhe a fonte do texto. */
export function selectFont(f2) {
  state.font = f2;
  buildFontChips();
}
/** Proporção do canvas, com o lado maior em 400 px. */
export function setRatio(w, h) {
  const base = 400;
  const ratio = w / h;
  if (ratio >= 1) { state.w = base; state.h = Math.round(base / ratio); }
  else { state.h = base; state.w = Math.round(base * ratio); }
  document.getElementById('cw').value = state.w;
  document.getElementById('ch').value = state.h;
  paintCanvasSize();
}
/** Alterna entre 'vector' e 'pixel'. */
export function setMode(m) {
  state.mode = m;
  document.getElementById('mb-vec').setAttribute('aria-pressed', m === 'vector' ? 'true' : 'false');
  document.getElementById('mb-px').setAttribute('aria-pressed', m === 'pixel' ? 'true' : 'false');
  document.getElementById('main-svg').style.display = m === 'vector' ? 'block' : 'none';
  document.getElementById('px-canvas').style.display = m === 'pixel' ? 'block' : 'none';
}

// Sliders — valor no `state`, no número ao lado e no trecho preenchido da barra. O seed é campo
// digitável, tratado em explore.js.
[['s-comp','sv-comp', v => { state.comp = v/100; return v; }],
 ['s-sym', 'sv-sym',  v => { state.sym  = v/100; return v; }],
 ['s-sw',  'sv-sw',   v => { state.sw   = v/10;  return (v/10).toFixed(1); }],
 ['s-fill','sv-fill', v => { state.fill  = v/100; return v+'%'; }],
 ['s-wob', 'sv-wob',  v => { state.wob  = v/100; return v; }],
 ['s-copies','sv-copies', v => { copies = v; state.rep = makeRep(parseRep(state.rep).kind, v); return v; }],
].forEach(([id, sv, fn]) => {
  document.getElementById(id).addEventListener('input', e => {
    document.getElementById(sv).textContent = fn(+e.target.value);
    paintSlider(e.target);
  });
});

/**
 * Lê um campo de tamanho e o prende na faixa que o campo anuncia (50–3000); vazio ou inválido
 * volta ao valor atual. Importa porque o tamanho agora entra no histórico.
 */
function readDim(input, current) {
  const v = Math.round(+input.value);
  const ok = input.value.trim() !== '' && Number.isFinite(v) ? Math.max(50, Math.min(3000, v)) : current;
  input.value = ok;
  return ok;
}
document.getElementById('cw').addEventListener('change', e => { state.w = readDim(e.target, state.w); paintCanvasSize(); });
document.getElementById('ch').addEventListener('change', e => { state.h = readDim(e.target, state.h); paintCanvasSize(); });
