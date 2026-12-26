// src/core/repeat.js
// «Repetir» (DEC-033): arruma cópias do desenho no canvas, por fora do gerador, em qualquer tipo.
// O retrato guarda um texto só: 'none', 'mirror', ou forma-cópias ('ring-6'). As cópias são desenhos de
// verdade, e não <use>, porque há programa de destino que não o importa.

import { trace } from './silhouette.js';

/** Arranjos, na ordem dos botões. */
export const REP_KINDS = ['none', 'mirror', 'spin', 'ring', 'grid'];
export const COPIES = { min: 2, max: 8, start: 4 };
/** Texto válido no retrato e no link. */
export const REP_FORMAT = /^(?:none|mirror|(?:spin|ring|grid)-[2-8])$/;
/** Teto do SVG repetido, em caracteres: acima disso saem cópias (o navegador e o Canva sofrem). */
export const WEIGHT_MAX = 400_000;

/** 'ring-6' → { kind: 'ring', n: 6 }; espelho são sempre 2. */
export function parseRep(rep) {
  const [kind, n] = rep.split('-');
  return { kind, n: kind === 'none' ? 1 : kind === 'mirror' ? 2 : +n };
}
/** O contrário de parseRep. */
export const makeRep = (kind, n) => (kind === 'none' || kind === 'mirror' ? kind : `${kind}-${n}`);

const GROW = 2.2; // desenho pequeno cresce para ocupar o lugar, até aqui
const rad = deg => deg * Math.PI / 180;
/** Matriz: o ponto (x, y) do desenho vai para (px, py), com escala k, giro deg e, se flip, reflexo no eixo pedido. */
function place(x, y, px, py, k, deg = 0, flip = '') {
  const c = Math.cos(rad(deg)) * k, s = Math.sin(rad(deg)) * k, fx = flip === 'x' ? -1 : 1, fy = flip === 'y' ? -1 : 1;
  return [c * fx, s * fx, -s * fy, c * fy, px - c * fx * x + s * fy * y, py - s * fx * x - c * fy * y];
}

/** Contorno convexo (cadeia monótona): basta ele para saber onde o desenho cabe. */
function hull(pts) {
  const p = pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = list => {
    const out = [];
    for (const q of list) {
      while (out.length > 1 && (out.at(-1)[0] - out.at(-2)[0]) * (q[1] - out.at(-2)[1]) <= (out.at(-1)[1] - out.at(-2)[1]) * (q[0] - out.at(-2)[0])) out.pop();
      out.push(q);
    }
    return out;
  };
  return [...half(p), ...half(p.reverse())];
}

/**
 * Contorno e caixa do desenho. Conta também o que passa da borda do canvas (padrões passam): na cópia
 * reduzida essa sobra aparece, e sem ela as cópias se atropelariam. O limite é só contra exageros.
 */
function measure(svg, W, H) {
  const pts = [];
  trace(svg, Math.min(W, H) / 25, (x, y) => { if (x > -W / 2 && y > -H / 2 && x < 1.5 * W && y < 1.5 * H) pts.push([x, y]); });
  if (!pts.length) return null;
  const edge = hull(pts), xs = edge.map(p => p[0]), ys = edge.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return { edge, x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: Math.max(x1 - x0, 1), h: Math.max(y1 - y0, 1) };
}

/** Em quantas partes iguais o desenho já se repete em volta do centro (1 = nenhuma). r: raio dele. */
function ownFolds(svg, cx, cy, r) {
  const cell = r / 40, key = (x, y) => Math.round((x - cx) / cell) * 1000 + Math.round((y - cy) / cell), seen = new Map();
  trace(svg, cell, (x, y) => { const q = key(x, y); if (!seen.has(q)) seen.set(q, [x, y]); });
  const pts = [...seen.values()], near = new Set();
  for (const [x, y] of pts) for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) near.add(key(x + i * cell, y + j * cell));
  const some = pts.filter((_, i) => i % Math.ceil(pts.length / 600) === 0);
  for (const f of [8, 6, 5, 4, 3, 2]) {
    const c = Math.cos(2 * Math.PI / f), s = Math.sin(2 * Math.PI / f);
    const hit = some.filter(([x, y]) => near.has(key(cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c))).length;
    if (hit >= some.length * 0.96) return f;
  }
  return 1;
}

/** Lugar de cada cópia: { k: escala, at: matrizes }. */
function layout(kind, n, box, W, H, svg) {
  const m = Math.min(W, H) * 0.04, aw = W - 2 * m, ah = H - 2 * m, { x, y, w, h } = box;
  if (kind === 'mirror') {
    const g = 0.05, side = Math.min(aw / (w * (2 + g)), ah / h, GROW), stack = Math.min(aw / w, ah / (h * (2 + g)), GROW);
    if (side >= stack) { const d = side * w * (1 + g) / 2; return { k: side, at: [place(x, y, W / 2 - d, H / 2, side), place(x, y, W / 2 + d, H / 2, side, 0, 'x')] }; }
    const d = stack * h * (1 + g) / 2;
    return { k: stack, at: [place(x, y, W / 2, H / 2 - d, stack), place(x, y, W / 2, H / 2 + d, stack, 0, 'y')] };
  }
  if (kind === 'spin') {
    const cx = W / 2, cy = H / 2;
    const r = Math.max(...box.edge.map(p => Math.hypot(p[0] - cx, p[1] - cy)), 1), k = Math.min((Math.min(W, H) / 2 - m) / r, GROW);
    // Desenho que já se repete em volta do centro: as cópias entram nos vãos, não umas sobre as outras.
    const step = 360 / (n * ownFolds(svg, cx, cy, r));
    return { k, at: Array.from({ length: n }, (_, i) => place(cx, cy, cx, cy, k, i * step)) };
  }
  if (kind === 'ring') {
    // Cada cópia fica na sua fatia de 360°/n: a maior escala em que o contorno cabe na fatia e no canvas.
    const R = Math.min(W, H) / 2 - m, slope = n === 2 ? 1e6 : Math.tan(Math.PI / n);
    const edge = box.edge.map(p => [Math.abs(p[0] - x), y - p[1]]); // [para o lado, para fora]
    const reach = k => Math.min(...edge.map(([u, v]) => (u * k > R ? -Infinity : Math.sqrt(R * R - u * u * k * k) - v * k)));
    const fits = k => { const rho = reach(k); return edge.every(([u, v]) => u * k <= slope * (rho + v * k)); };
    let k = 0, hi = GROW;
    for (let i = 0; i < 18; i++) { const mid = (k + hi) / 2; if (fits(mid)) k = mid; else hi = mid; }
    k *= 0.97;
    const rho = reach(k);
    return { k, at: Array.from({ length: n }, (_, i) => { const a = i * 360 / n; return place(x, y, W / 2 + rho * Math.sin(rad(a)), H / 2 - rho * Math.cos(rad(a)), k, a); }) };
  }
  // Grade: o número de linhas que deixa as cópias maiores; linha incompleta fica centrada.
  let best = null;
  for (let rows = 1; rows <= n; rows++) {
    const cols = Math.ceil(n / rows);
    if (Math.ceil(n / cols) !== rows) continue;
    const k = Math.min(aw / cols * 0.94 / w, ah / rows * 0.94 / h, GROW);
    if (!best || k > best.k * 1.001) best = { rows, cols, k };
  }
  const { rows, cols, k } = best, gx = Math.min(aw / cols, w * k * 1.25), gy = Math.min(ah / rows, h * k * 1.25), at = [];
  for (let r = 0, left = n; r < rows; r++) {
    const c = Math.min(cols, left); left -= c;
    for (let i = 0; i < c; i++) at.push(place(x, y, W / 2 + (i - (c - 1) / 2) * gx, H / 2 + (r - (rows - 1) / 2) * gy, k));
  }
  return { k, at };
}

const f = v => +v.toFixed(4);
/** Quantas cópias saíram do último desenho repetido — menos que o pedido quando ele é pesado. */
export const lastRepeat = { asked: 1, drawn: 1 };

/**
 * Desenha com o arranjo pedido.
 * @param {(sw: number) => string} draw - o desenho simples, dada a espessura do traço
 * @param {string} rep - 'none', 'mirror' ou forma-cópias
 * @param {number} W - largura do canvas
 * @param {number} H - altura do canvas
 * @param {number} sw - espessura pedida
 * @returns {string} elementos SVG
 */
export function repeatArt(draw, rep, W, H, sw) {
  const one = draw(sw), { kind, n: asked } = parseRep(rep);
  const box = kind === 'none' ? null : measure(one, W, H);
  if (!box) { lastRepeat.asked = lastRepeat.drawn = 1; return one; }
  const n = kind === 'mirror' ? 2 : Math.max(2, Math.min(asked, Math.floor(WEIGHT_MAX / one.length)));
  Object.assign(lastRepeat, { asked, drawn: n });
  const { k, at } = layout(kind, n, box, W, H, one);
  // A escala encolhe ou engorda o traço junto: compensa, para a espessura continuar perto da pedida.
  const art = draw(sw / Math.sqrt(k));
  return at.map(m => `<g transform="matrix(${m.map(f).join(' ')})">\n${art}\n</g>`).join('\n');
}
