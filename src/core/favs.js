// src/core/favs.js
// Favoritos (DEC-031): cada um é o texto do link do desenho, guardado neste navegador. Guardar o link,
// e não o SVG, mantém a lista pequena e faz tudo que entra — inclusive de arquivo importado — passar
// pela mesma validação do endereço.

import { snapshot, ART_REV } from './state.js';
import { encode, decode } from './link.js';
import { t } from './i18n.js';
import { setTip } from './tips.js';
import { toast } from './toast.js';
import { artName, paintThumb } from './generate.js';

const STORE_KEY = 'vf-favs';
const MAX = 200;
let list = [];              // textos de link, do mais novo ao mais antigo
const tiles = new Map();    // texto → elemento já montado
let unsaved = false;        // o navegador recusou a última gravação: a memória sabe mais que o disco
let openArt = () => {};

/** Fica só com o que descreve um desenho, sem repetir. A revisão de quem salvou é preservada. */
function clean(items) {
  const out = [], seen = new Set();
  for (const it of Array.isArray(items) ? items : []) {
    const d = typeof it === 'string' && it.length < 2000 ? decode(it) : null;
    if (!d) continue;
    const q = encode(d.s).replace(/r=\d+$/, 'r=' + d.rev), id = artId(q);
    if (seen.has(id)) continue;
    seen.add(id); out.push(q);
  }
  return out;
}
/** O desenho, sem a revisão: o mesmo desenho salvo em duas revisões é um favorito só. */
const artId = q => q.replace(/&r=\d+$/, '');

function load() {
  if (unsaved) return; // reler agora perderia o que não foi gravado (FIX-009)
  try { list = clean(JSON.parse(localStorage.getItem(STORE_KEY))?.items); } catch (e) { /* ilegível ou bloqueado: segue com o que há na memória */ }
}
/** Grava; false se o navegador recusar (bloqueado ou cheio) — a lista vale só até fechar a aba. */
function store() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, items: list })); unsaved = false; } catch (e) { unsaved = true; }
  return !unsaved;
}
/** Troca a lista a partir do que está gravado AGORA (outra aba pode ter mexido) e avisa se não gravou. */
function change(fn, okToast) {
  load();
  list = fn(list);
  const saved = store();
  paintFavs();
  if (!saved) toast('fav.noStore'); else okToast?.();
}

/** Salva o desenho atual no topo da lista. */
export function saveFav() {
  load();
  const q = encode(snapshot());
  if (list.some(x => artId(x) === artId(q))) { toast('fav.dup'); return; }
  if (list.length >= MAX) { toast('fav.full', { vars: { n: MAX } }); return; }
  change(l => [q, ...l], () => toast(sketched() ? 'fav.savedSketch' : 'fav.saved'));
}
let sketched = () => false;

function removeFav(q) {
  const at = list.indexOf(q);
  change(l => l.filter(x => x !== q), () => toast('fav.removed', { action: 'act.undoShort',
    onAction: () => change(l => (l.includes(q) ? l : [...l.slice(0, at), q, ...l.slice(at)])) }));
}

/** Baixa a lista em .json. */
export function exportFavs() {
  load();
  if (!list.length) { toast('fav.none'); return; }
  const blob = new Blob([JSON.stringify({ app: 'vectorforge', v: 1, items: list }, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'vectorforge-favoritos.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** Junta os favoritos de um .json aos que já existem; nunca apaga nem reordena os atuais. */
export async function importFavs(file) {
  if (!file) return;
  let items = [];
  try { if (file.size < 1e6) items = clean(JSON.parse(await file.text())?.items); } catch (e) { /* não é JSON */ }
  if (!items.length) { toast('fav.badFile'); return; }
  load();
  const have = new Set(list.map(artId)), fresh = items.filter(q => !have.has(artId(q)));
  const add = fresh.slice(0, MAX - list.length);
  change(l => [...l, ...add], () => toast(add.length < fresh.length ? 'fav.importedPart' : 'fav.imported', { vars: { n: add.length, dup: items.length - fresh.length, max: MAX } }));
}

function makeTile(q) {
  const el = document.createElement('div');
  el.className = 'fav';
  el.innerHTML = '<button class="thumb"></button><button class="fav-x"><svg class="i" aria-hidden="true"><use href="#i-x"/></svg></button>';
  const [open, del] = el.children;
  open.addEventListener('click', () => { const d = decode(q); openArt(d.s); if (d.rev !== ART_REV) toast('link.rev'); });
  del.addEventListener('click', () => removeFav(q));
  return el;
}

let queue = null;
/** Refaz a grade; miniatura nova é desenhada uma por vez, para a lista grande não travar a tela. */
export function paintFavs() {
  const grid = document.getElementById('fav-grid');
  for (const [q, el] of tiles) if (!list.includes(q)) { el.remove(); tiles.delete(q); }
  list.forEach((q, i) => {
    let el = tiles.get(q);
    if (!el) tiles.set(q, el = makeTile(q));
    if (grid.children[i] !== el) grid.insertBefore(el, grid.children[i] || null);
    const { s } = decode(q), name = `${artName(s)} · seed ${s.seed}`;
    setTip(el.children[0], t('fav.open', { name }));
    setTip(el.children[1], t('fav.remove', { name }));
  });
  document.getElementById('fav-count').textContent = list.length === 1 ? t('fav.one') : t('fav.count', { n: list.length });
  document.getElementById('fav-empty').hidden = list.length > 0;
  clearTimeout(queue);
  const step = () => {
    const next = list.find(q => !tiles.get(q).children[0].firstChild);
    if (!next) return;
    paintThumb(tiles.get(next).children[0], decode(next).s);
    queue = setTimeout(step, 15);
  };
  queue = setTimeout(step, 15);
}

/**
 * @param {(s: object) => void} open - abre um retrato no editor
 * @param {() => boolean} hasSketch - há ornamento feito à mão, que o link não guarda?
 */
export function initFavs(open, hasSketch) {
  openArt = open; sketched = hasSketch;
  load();
  paintFavs();
  // Outra aba mexeu na lista.
  window.addEventListener('storage', e => { if (e.key === STORE_KEY) { load(); paintFavs(); } });
  const input = document.getElementById('fav-file');
  input.addEventListener('change', () => { importFavs(input.files[0]); input.value = ''; });
}
