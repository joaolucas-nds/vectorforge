// src/core/explore.js
// Ciclo de exploração (Fase A da análise 261112, DEC-015): prévia ao vivo, Surprise (sorteia
// tudo o que não estiver travado e nunca repete o último), cadeados por parâmetro, novo seed,
// desfazer/refazer e variações «Like this». Não toca gerador nenhum: só muda `state`, os
// controles da UI e chama doGen() — por isso o `npm run regress` continua com 0 mudanças.
// Anti-repetição (DEC-022): R e Surprise sorteiam vários candidatos e mostram o que menos repete
// as últimas imagens exibidas — por silhueta e pelas escolhas discretas do gerador.

import { state, STYLES, TYPES_BY_STYLE, PALETTES, snapshot, withSnapshot, usesText } from './state.js';
import { mkRand, recordChoices } from './utils.js';
import { buildStyleGrid, buildTypeChips, buildPalettes, buildFontChips, buildRep, buildLine, paintCanvasSize, paintSlider, setMode } from './ui.js';
import { t } from './i18n.js';
import { setTip } from './tips.js';
import { paintSections, paintNotes } from './panels.js';
import { toast } from './toast.js';
import { randomPalette } from './harmony.js';
import { doGen, drawFull, currentThumb, paintThumb, artName } from './generate.js';
import { refit, paintBgButton } from './view.js';
import { occupancy, silhouetteIoU } from './silhouette.js';
import { makeRep } from './repeat.js';
import { LINES } from './stroke.js';

/** Parâmetros que o Surprise sorteia e que um cadeado pode travar. */
export const LOCKABLE = ['style', 'type', 'pal', 'comp', 'sym', 'rep', 'sw', 'line', 'wob', 'fill', 'seed'];
export const locks = {};

/** Com que frequência o Surpreender repete o desenho (DEC-033): aparece sem dominar. */
const REP_CHANCE = 0.25;
/** Tipos em que o giro embola: o Surpreender não o sorteia neles. À mão, continua disponível. */
const NO_SPIN = new Set(['artdeco/pattern', 'artdeco/ornament', 'geometric/tessellation', 'celtic/knotwork', 'islamic/girih', 'islamic/pattern',
  'minimal/glyph', 'organic/leaf', 'organic/wave', 'organic/flow', 'botanical/tree', 'botanical/dragon']);

/** Com que frequência o Surpreender mexe no traço (DEC-034): sorteio à parte do «Repetir». */
const STROKE_CHANCE = 0.25;
/** Tipos feitos de contas miúdas: o duplo as empasta, e o Surpreender não o sorteia neles. */
const NO_DOUBLE = new Set(['artdeco/ornament', 'organic/phyllotaxis']);

const HISTORY_MAX = 60;
const HISTORY_SHOWN = 12; // miniaturas na faixa
/** Entradas {s: snapshot, el: miniatura (botão) ou null enquanto não desenhada}. */
const history = [];
let cursor = -1;
let restoring = false;

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function setSlider(id, value, label) {
  const el = document.getElementById(id);
  el.value = value;
  paintSlider(el);
  document.getElementById(id.replace('s-', 'sv-')).textContent = label;
}

/**
 * Escreve um snapshot no `state` e em todos os controles. Os sliders recebem valores em
 * unidades do próprio slider (inteiros), porque doGen() relê os sliders para o `state`.
 */
export function applySnapshot(s) {
  Object.assign(state, s);
  setSlider('s-comp', Math.round(s.comp * 100), Math.round(s.comp * 100));
  setSlider('s-sym', Math.round(s.sym * 100), Math.round(s.sym * 100));
  setSlider('s-sw', Math.round(s.sw * 10), (Math.round(s.sw * 10) / 10).toFixed(1));
  setSlider('s-fill', Math.round(s.fill * 100), Math.round(s.fill * 100) + '%');
  setSlider('s-wob', Math.round(s.wob * 100), Math.round(s.wob * 100));
  document.getElementById('s-seed').value = s.seed;
  document.getElementById('cw').value = s.w;
  document.getElementById('ch').value = s.h;
  document.getElementById('tv-ta').value = s.text;
  paintCanvasSize();
  buildStyleGrid(); buildTypeChips(); buildPalettes(); buildFontChips(); buildRep(); buildLine();
  paintBgButton();
  setMode(s.mode);
}

/** Registra o estado atual no histórico (ignora repetição; descarta o «futuro» depois de um undo). */
export function recordHistory() {
  if (restoring) return;
  const s = snapshot();
  if (cursor >= 0 && same(history[cursor].s, s)) return;
  history.splice(cursor + 1);
  history.push({ s, el: null });
  if (history.length > HISTORY_MAX) history.shift();
  cursor = history.length - 1;
  updateHistoryButtons();
}

/**
 * Faixa do histórico: as 12 últimas entradas (ou as 12 a partir da atual, quando se voltou mais que
 * isso). Cada miniatura é desenhada uma vez e o botão é reaproveitado. Botão que continua na faixa não
 * sai do lugar, para não perder o foco do teclado.
 */
export function paintHistory() {
  const row = document.getElementById('hist-row');
  const from = Math.max(0, Math.min(history.length - HISTORY_SHOWN, cursor));
  const shown = history.slice(from, from + HISTORY_SHOWN);
  for (const h of shown) {
    if (h.el) continue;
    h.el = document.createElement('button');
    h.el.className = 'thumb';
    // A miniatura «Atual» acabou de ser desenhada; serve de cópia quando é o mesmo estado.
    paintThumb(h.el, h.s, state.vars[0] && same(state.vars[0], h.s) && h.s.mode === 'vector' ? currentThumb : undefined);
    h.el.addEventListener('click', () => goTo(history.indexOf(h)));
  }
  const keep = new Set(shown.map(h => h.el));
  [...row.children].forEach(el => keep.has(el) || el.remove());
  shown.forEach((h, i) => {
    if (row.children[i] !== h.el) row.insertBefore(h.el, row.children[i] || null);
    if (from + i === cursor) h.el.setAttribute('aria-current', 'true'); else h.el.removeAttribute('aria-current');
    setTip(h.el, t('hist.item', { what: artName(h.s), seed: h.s.seed, w: h.s.w, h: h.s.h }));
  });
  const el = history[cursor]?.el;
  if (el) row.scrollLeft = el.offsetLeft - row.offsetLeft - row.clientWidth / 2 + el.offsetWidth / 2;
}
let histTimer = null;
/** Pinta a faixa quando a rajada de cliques para, para não atrasar o desenho principal. */
function scheduleHistory() { clearTimeout(histTimer); histTimer = setTimeout(paintHistory, 160); }

/** Vai direto a uma entrada do histórico (clique na miniatura). */
function goTo(i) {
  if (i < 0 || i === cursor) return;
  cursor = i;
  restore();
}

/** Adota um retrato: controles, desenho e histórico. */
export function commit(s) { applySnapshot(s); doGen(); recordHistory(); }

// ── Anti-repetição no sorteio (DEC-022, análise 261119) ─────────────────────
// R e Surprise geram até `max` candidatos e mostram o que menos repete as `recent` últimas imagens
// do histórico. «Repete» = mesma silhueta (IoU ≥ `sameIoU` na malha 16×16) OU mesmas escolhas do
// pickOne no mesmo tipo; as duas juntas pesam o dobro. Empate: o mais distante (fração de escolhas
// diferentes + 1 − IoU). Medido na análise: com 12 candidatos e janela 10, o R chega a 0,2 do piso
// teórico de repetição; janela curta (4) quase não ajuda; o Mitchell puro (só a distância) piora
// com poucas caras. O orçamento protege os tipos pesados (padrão em canvas 1200 ≈ 25 ms por candidato).
export const NOVELTY = { max: 12, min: 2, budgetMs: 30, recent: 10, sameIoU: 0.8 };

const fpCache = new Map();
const FP_CACHE_MAX = 300;

/**
 * Dá para prever o que o doGen vai desenhar? Não no Pixel Art (não é SVG) nem com texto no
 * Texto → Forma (o desenho é o texto, não o gerador): aí vale o primeiro sorteio.
 */
function canPreview() {
  return state.mode === 'vector' && !state.text.trim();
}

/**
 * «Impressão digital» de um snapshot no canvas atual: silhueta + escolhas do pickOne. Gera o desenho
 * como o doGen geraria (mesmo centro, tamanho e parâmetros), sem tocar o DOM. O traço fica de fora: a
 * mesma forma tracejada ainda é a mesma forma. Guardada em cache.
 * @param {object} s - snapshot
 * @returns {{kind: string, occ: Set<number>, ch: number[]}}
 */
function fingerprint(s) {
  const key = [s.style, s.type, s.comp, s.sym, s.sw, s.fill, s.seed, s.w, s.h, s.rep].join('|');
  let fp = fpCache.get(key);
  if (!fp) {
    const [svg, ch] = withSnapshot({ ...s, line: 'solid', wob: 0 }, () => recordChoices(() => drawFull()));
    fp = { kind: [s.style, s.type, s.rep].join('/'), occ: occupancy(svg, s.w, s.h), ch };
    if (fpCache.size >= FP_CACHE_MAX) fpCache.clear();
    fpCache.set(key, fp);
  }
  return fp;
}

/** Fração de posições diferentes entre duas tuplas de escolhas (0 = iguais; vazias = iguais). */
function choiceDistance(a, b) {
  const n = Math.max(a.length, b.length);
  if (!n) return 0;
  let d = 0;
  for (let i = 0; i < n; i++) if (a[i] !== b[i]) d++;
  return d / n;
}

/** Nota de novidade de um candidato contra as imagens recentes (maior = repete menos). */
function noveltyScore(fp, recent) {
  let same = 0, nearest = Infinity;
  for (const r of recent) {
    const v = silhouetteIoU(fp.occ, r.occ);
    const sameKind = r.kind === fp.kind;
    const dc = sameKind ? choiceDistance(fp.ch, r.ch) : 1;
    const sameChoices = sameKind && dc === 0, sameShape = v >= NOVELTY.sameIoU;
    if (sameChoices && sameShape) same += 2; else if (sameChoices || sameShape) same++;
    nearest = Math.min(nearest, dc + (1 - v));
  }
  return -10 * same + (recent.length ? nearest : 0);
}

/**
 * Melhor de vários sorteios: chama draw() até NOVELTY.max vezes (pelo menos NOVELTY.min, e para
 * quando o orçamento de tempo estoura) e devolve o snapshot que menos repete as últimas imagens.
 * Sem previsão possível (canPreview), devolve o primeiro sorteio — o comportamento de antes.
 * @param {() => (object|null)} draw - um sorteio já respeitando cadeados; null = nada a sortear
 * @returns {object|null}
 */
function pickNovel(draw) {
  const first = draw();
  if (!first || !canPreview()) return first;
  const t0 = performance.now();
  const recent = history.slice(Math.max(0, cursor - NOVELTY.recent + 1), cursor + 1).map(h => fingerprint(h.s));
  let best = first, bestScore = noveltyScore(fingerprint(first), recent);
  for (let k = 1; k < NOVELTY.max; k++) {
    if (k >= NOVELTY.min && performance.now() - t0 >= NOVELTY.budgetMs) break;
    const s = draw();
    if (!s) break;
    const sc = noveltyScore(fingerprint(s), recent);
    if (sc > bestScore) { best = s; bestScore = sc; }
  }
  return best;
}

/**
 * Surprise: sorteia cada parâmetro não travado, sempre em unidades que os sliders representam.
 * Travar o tipo também segura o estilo (os tipos pertencem a um estilo). Cada sorteio tenta até
 * 8 vezes produzir algo diferente do estado atual; entre os candidatos, fica o que menos repete
 * as últimas imagens (pickNovel). Se tudo estiver travado, avisa e não muda nada.
 * @param {() => number} [rand] - fonte de acaso (Math.random por padrão; injetável em teste)
 * @returns {boolean} true se gerou algo novo
 */
export function surprise(rand = Math.random) {
  const prev = snapshot();
  const pick = n => Math.floor(rand() * n);
  const int = (a, b) => a + pick(b - a + 1);
  const draw = () => {
    for (let attempt = 0; attempt < 8; attempt++) {
      const s = { ...prev };
      if (!locks.style && !locks.type) s.style = STYLES[pick(STYLES.length)].id;
      const types = TYPES_BY_STYLE[s.style];
      if (!locks.type || !types.includes(s.type)) s.type = types[pick(types.length)];
      if (!locks.pal) s.pal = pick(PALETTES.length);
      if (!locks.comp) s.comp = int(15, 95) / 100;
      if (!locks.sym) s.sym = int(0, 100) / 100;
      if (!locks.rep) {
        const kinds = NO_SPIN.has(`${s.style}/${s.type}`) ? ['mirror', 'ring', 'grid'] : ['mirror', 'spin', 'ring', 'grid'];
        const kind = rand() < REP_CHANCE ? kinds[pick(kinds.length)] : 'none';
        s.rep = makeRep(kind, kind === 'spin' ? int(2, 5) : int(3, 8)); // giro com muitas cópias escurece
      }
      if (!locks.sw) s.sw = int(6, 24) / 10;
      // Um sorteio para os dois: tracejado, pontilhado, duplo ou só tremido; às vezes a linha também treme.
      const styled = rand() < STROKE_CHANCE, how = NO_DOUBLE.has(`${s.style}/${s.type}`) ? [1, 2, 0][pick(3)] : pick(4);
      if (!locks.line) s.line = styled ? LINES[how] : 'solid';
      if (!locks.wob) s.wob = styled && (how === 0 || rand() < 0.25) ? int(20, 60) / 100 : 0;
      if (!locks.fill) s.fill = rand() < 0.5 ? 0 : int(10, 60) / 100;
      if (!locks.seed) s.seed = int(1, 999);
      if (!same(s, prev)) return s;
    }
    return null;
  };
  const s = pickNovel(draw);
  if (s) { commit(s); return true; }
  toast('lock.all', { action: 'lock.release', onAction: unlockAll });
  return false;
}

/**
 * Novo seed (tecla R): ação explícita, por isso ignora o cadeado do seed. Nunca repete o atual;
 * entre os candidatos, fica o que menos repete as últimas imagens (pickNovel).
 * @param {() => number} [rand] - fonte de acaso (Math.random por padrão; injetável em teste)
 */
export function newSeed(rand = Math.random) {
  const base = snapshot();
  const draw = () => {
    let seed = base.seed;
    while (seed === base.seed) seed = 1 + Math.floor(rand() * 999);
    return { ...base, seed };
  };
  commit(pickNovel(draw));
}

/** Volta uma entrada do histórico; false se já está na primeira. */
export function undo() {
  if (cursor <= 0) return false;
  cursor--; restore(); return true;
}
/** Avança uma entrada do histórico; false se já está na última. */
export function redo() {
  if (cursor >= history.length - 1) return false;
  cursor++; restore(); return true;
}
function restore() {
  restoring = true;
  applySnapshot(history[cursor].s); doGen();
  restoring = false;
  updateHistoryButtons();
}
function updateHistoryButtons() {
  const u = document.getElementById('btn-undo'), r = document.getElementById('btn-redo');
  if (u) u.disabled = cursor <= 0;
  if (r) r.disabled = cursor >= history.length - 1;
  scheduleHistory();
}

/**
 * Variações «Like this»: a 0 é o próprio estado; as outras 3 mexem ±20 pontos em Complexity e
 * Symmetry e trocam o seed — respeitando os cadeados. Determinístico pelo estado atual, para as
 * miniaturas não mudarem sozinhas a cada redesenho.
 * @returns {object[]} 4 snapshots
 */
export function variationSnapshots() {
  const base = snapshot();
  const r = mkRand(base.seed * 7919 + Math.round(base.comp * 100) * 31 + Math.round(base.sym * 100));
  const nudge = v => Math.max(0, Math.min(100, Math.round(v * 100 + (r() * 40 - 20)))) / 100;
  return [0, 1, 2, 3].map(i => i === 0 ? base : {
    ...base,
    comp: locks.comp ? base.comp : nudge(base.comp),
    sym:  locks.sym  ? base.sym  : nudge(base.sym),
    seed: locks.seed ? base.seed : 1 + Math.floor(r() * 999),
  });
}

/** Liga/desliga o cadeado de um parâmetro e atualiza o ícone. */
export function toggleLock(key) {
  locks[key] = !locks[key];
  paintLocks();
}
/** Solta todos os cadeados. */
export function unlockAll() {
  for (const k of LOCKABLE) locks[k] = false;
  paintLocks();
}
/** Troca a paleta por uma própria, sorteada com harmonia e contraste conferido. */
export function shufflePalette() { commit({ ...snapshot(), pal: randomPalette() }); }
/** Leva o texto digitado para um tipo que o mostra. */
export function showAsGlyph() { commit({ ...snapshot(), style: 'minimal', type: 'glyph', mode: 'vector' }); }
/** Refaz o estado e a dica dos cadeados. */
export function paintLocks() {
  document.querySelectorAll('[data-lock]').forEach(b => {
    const on = !!locks[b.dataset.lock];
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    setTip(b, t(on ? 'lock.on' : 'lock.off', { name: t('par.' + b.dataset.lock) }));
  });
  paintSections(locks);
}

/**
 * Embrulha uma ação de UI (escolher estilo, tipo, paleta, proporção, modo) para que ela já
 * redesenhe e entre no histórico — a prévia ao vivo dos controles discretos.
 */
export function live(fn) {
  return (...args) => { fn(...args); doGen(); recordHistory(); };
}

let timer = null;
function schedule(ms) { clearTimeout(timer); timer = setTimeout(doGen, ms); }

const TEXT_TARGET = /^(text|number|search|email|url)$/;
function typingInField(t) {
  return !!t && (t.tagName === 'TEXTAREA' || t.isContentEditable || (t.tagName === 'INPUT' && TEXT_TARGET.test(t.type)));
}

// Como o foco chegou onde está. Clicar num botão também deixa o foco nele, e aí o Espaço tem de
// continuar surpreendendo; só quem chegou por Tab espera que o Espaço acione o botão.
let tabbed = false;
/** O foco atual chegou pelo teclado? */
export const focusByKeyboard = () => tabbed;

/** Campo do seed: só entra inteiro de 1 a 999; qualquer outra coisa volta ao valor atual. */
function commitSeed(el) {
  const v = Number(el.value);
  if (el.value.trim() === '' || !Number.isInteger(v) || v < 1 || v > 999) { el.value = state.seed; return; }
  if (v === state.seed) return;
  state.seed = v;
  doGen();
  recordHistory();
}

/** Liga a prévia ao vivo dos sliders/campos, os atalhos de teclado e o re-enquadramento (FIX-003). */
export function initExplore() {
  ['s-comp', 's-sym', 's-copies', 's-sw', 's-wob', 's-fill'].forEach(id => {
    const el = document.getElementById(id);
    paintSlider(el);
    el.addEventListener('input', () => schedule(120));   // arrastando: redesenha com debounce
    el.addEventListener('change', recordHistory);        // soltou: entra no histórico
    // Rolar o painel com o dedo em cima do controle: o navegador muda o valor no toque e só depois vê
    // que era rolagem (pointercancel). O valor volta ao que era.
    let before = null;
    el.addEventListener('pointerdown', () => { before = el.value; });
    el.addEventListener('pointercancel', () => {
      if (before === null || el.value === before) return;
      el.value = before;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
  });
  ['cw', 'ch'].forEach(id => document.getElementById(id).addEventListener('change', () => { doGen(); recordHistory(); }));
  document.getElementById('s-seed').addEventListener('change', e => commitSeed(e.target));
  const ta = document.getElementById('tv-ta');
  ta.addEventListener('input', () => { state.text = ta.value; paintNotes(); schedule(300); });
  // Texto que não aparece no desenho não vira entrada própria: entra junto com a próxima ação.
  ta.addEventListener('change', () => { if (usesText(state) || !state.text.trim()) recordHistory(); });

  document.addEventListener('mousedown', () => { tabbed = false; }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Tab') tabbed = true; }, true);
  let ateSpace = false;
  // O Firefox aciona o botão focado ao SOLTAR o Espaço, mesmo com o keydown cancelado.
  document.addEventListener('keyup', e => { if (e.code === 'Space' && ateSpace) { e.preventDefault(); ateSpace = false; } });

  document.addEventListener('keydown', e => {
    if (typingInField(e.target)) return;
    const mod = e.ctrlKey || e.metaKey;
    const k = e.key.toLowerCase();
    if (e.code === 'Space' && !mod) {
      if (tabbed && e.target.closest?.('button, select')) return; // é do botão, não do sorteio
      e.preventDefault(); ateSpace = true;
      if (!e.repeat) surprise();
    }
    else if (k === 'r' && !mod && !e.altKey) { e.preventDefault(); newSeed(); }
    else if (mod && k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
    else if (mod && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); redo(); }
  });

  // FIX-003: re-enquadra quando a janela muda de tamanho ou a aba volta a ficar visível.
  let rt = null;
  window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(refit, 150); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refit(); });

  paintLocks();
  recordHistory(); // estado inicial = primeira entrada do histórico
}
