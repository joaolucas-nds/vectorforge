// src/core/panels.js
// Seções recolhíveis do painel esquerdo e preferências da tela (seção aberta, resolução do PNG),
// lembradas neste navegador. A seção recolhida mostra o resumo e quantos cadeados tem (DEC-030).

import { state, palette, usesText, TEXT_TYPES } from './state.js';
import { t } from './i18n.js';
import { whyInert } from './inert.js';
import { parseRep } from './repeat.js';

const STORE_KEY = 'vf-ui';
const SECTION_LOCKS = { style: ['style', 'type'], shape: ['comp', 'sym', 'rep', 'seed'], stroke: ['sw', 'line', 'wob', 'fill'], color: ['pal'], canvas: [], text: [] };
let prefs = { open: {}, png: 2 };

function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(prefs)); } catch (e) { /* sem armazenamento: vale só nesta visita */ }
}

/** Proporções prontas do canvas: rótulo, largura e altura. */
export const RATIOS = [['1:1', 1, 1], ['4:3', 4, 3], ['16:9', 16, 9], ['3:4', 3, 4], ['A4', 210, 297]];

/** Nome da proporção do canvas atual: uma das prontas, a fração reduzida, ou '' se não for redonda. */
export function ratioName(w = state.w, h = state.h) {
  const r = RATIOS.find(([, a, b]) => Math.abs(w / h - a / b) < 0.004);
  if (r) return r[0];
  let a = w, b = h;
  while (b) [a, b] = [b, a % b];
  return w / a <= 21 && h / a <= 21 ? `${w / a}:${h / a}` : '';
}

/** « · tracejado · tremido», só o que foge do padrão. */
export const strokeName = s => (s.line === 'solid' ? '' : ' · ' + t('line.' + s.line).toLowerCase()) + (s.wob > 0 ? ' · ' + t('par.wob').toLowerCase() : '');

const SUMMARY = {
  style: () => `${t('style.' + state.style)} · ${t('type.' + state.type)}`,
  shape: () => `${Math.round(state.comp * 100)} · ${Math.round(state.sym * 100)}${state.rep === 'none' ? '' : ` · ${t('rep.' + parseRep(state.rep).kind).toLowerCase()} ×${parseRep(state.rep).n}`} · ${t('par.seed').toLowerCase()} ${state.seed}`,
  stroke: () => `${state.sw.toFixed(1)} · ${Math.round(state.fill * 100)}%${strokeName(state)}`,
  color: () => t('pal.' + palette().id),
  canvas: () => [`${state.w} × ${state.h}`, ratioName()].filter(Boolean).join(' · '),
  text: () => state.text.trim() || t('text.hint'),
};

/**
 * Refaz o resumo e a contagem de cadeados de cada seção.
 * @param {Object<string, boolean>} locks - cadeados ligados (explore.js)
 */
export function paintSections(locks) {
  document.querySelectorAll('.sec').forEach(sec => {
    const id = sec.dataset.sec, open = sec.querySelector('.sec-head').getAttribute('aria-expanded') === 'true';
    sec.querySelector('.sec-sum').textContent = open ? '' : SUMMARY[id]();
    const n = SECTION_LOCKS[id].filter(k => locks[k]).length, badge = sec.querySelector('.sec-locks');
    badge.hidden = n === 0;
    badge.lastElementChild.textContent = n;
    badge.title = n ? t('lock.count', { n }) : '';
  });
}

/**
 * Controle que não muda nada no desenho atual: apagado, desabilitado e com o motivo escrito. O valor e
 * o cadeado ficam como estão, para voltarem ao trocar de tipo. E o aviso do texto que não aparece.
 */
export function paintNotes() {
  for (const key of ['comp', 'sym', 'sw', 'wob', 'fill', 'seed']) {
    const why = whyInert(key, state), input = document.getElementById('s-' + key), note = document.getElementById('note-' + key);
    input.disabled = why !== null;
    input.closest('.ctl').classList.toggle('off', why !== null);
    note.hidden = why === null;
    note.textContent = why ? t(key === 'sym' && why === 'type' && state.rep === 'none' ? 'inert.sym' : 'inert.' + why, { name: t('par.' + key), type: t('type.' + state.type) }) : '';
  }
  // Repetir: não age no pixel art; e desenho pesado sai com menos cópias que o pedido.
  const off = whyInert('rep', state) !== null, { n } = parseRep(state.rep), fewer = !off && state.copies < n;
  document.querySelectorAll('#rep-chips button').forEach(b => { b.disabled = off; });
  document.getElementById('s-copies').disabled = off;
  document.getElementById('note-rep').hidden = !off && !fewer;
  document.getElementById('note-rep').textContent = off ? t('inert.pixel', { name: t('par.rep') }) : fewer ? t('rep.fewer', { n: state.copies }) : '';
  // Estilo do traço: não age no pixel art. Tremido: letra é letra, não tem pontos para mover.
  const flat = whyInert('line', state) !== null, noteLine = document.getElementById('note-line'), noteWob = document.getElementById('note-wob');
  document.querySelectorAll('#line-chips button').forEach(b => { b.disabled = flat; });
  noteLine.hidden = !flat;
  noteLine.textContent = flat ? t('inert.pixel', { name: t('par.line') }) : '';
  if (usesText(state)) { noteWob.hidden = false; noteWob.textContent = t('line.wobText'); }
  document.getElementById('note-style').hidden = state.mode !== 'pixel';
  const ignored = state.text.trim() !== '' && !usesText(state);
  document.getElementById('text-note').hidden = !ignored;
  if (ignored) document.getElementById('text-note-msg').textContent = state.mode === 'pixel' ? t('text.ignoredPixel')
    : t('text.ignored', { type: t('type.' + state.type), list: TEXT_TYPES.map(x => t('type.' + x)).join(', ') });
}

function setOpen(sec, open) {
  sec.querySelector('.sec-head').setAttribute('aria-expanded', open ? 'true' : 'false');
  sec.querySelector('.sec-body').hidden = !open;
}

/** Abre ou recolhe uma seção e lembra a escolha. Quem chama repinta os resumos. */
export function flipSection(id) {
  const sec = document.querySelector(`.sec[data-sec="${id}"]`);
  const open = sec.querySelector('.sec-body').hidden;
  setOpen(sec, open);
  prefs.open[id] = open;
  save();
}

/** Aplica o que ficou lembrado; valor estranho no armazenamento é ignorado. */
export function initPanels() {
  try {
    const p = JSON.parse(localStorage.getItem(STORE_KEY));
    if (p && typeof p.open === 'object' && p.open) prefs.open = p.open;
    if (p && [1, 2, 4].includes(p.png)) prefs.png = p.png;
  } catch (e) { /* idem */ }
  document.querySelectorAll('.sec').forEach(sec => {
    if (typeof prefs.open[sec.dataset.sec] === 'boolean') setOpen(sec, prefs.open[sec.dataset.sec]);
  });
  const sel = document.getElementById('png-scale');
  sel.value = String(prefs.png);
  sel.addEventListener('change', () => { prefs.png = +sel.value; save(); paintPngSize(); });
}

/** Multiplicador escolhido para o PNG (1, 2 ou 4). */
export function pngScale() { return prefs.png; }

/** Mostra em pixels o tamanho do PNG que vai sair. */
export function paintPngSize() {
  document.getElementById('png-size').textContent = t('exp.size', { w: state.w * prefs.png, h: state.h * prefs.png });
}
