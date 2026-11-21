// src/generators/organic.js — estilo Orgânico.
// F5, lote 5b (DEC-024): o seed escolhe o ESQUELETO de cada tipo — arranjo, hábito de
// crescimento, envelope, orientação — por cima do ruído contínuo (Simplex) que já dava a textura
// natural; os sliders seguem mandando na densidade (Complexity) e na contagem radial (Symmetry).
// Identidade do estilo: curvas (Bézier, espirais, ruído), crescimento, nada de quina reta.
// Até v0.12.0, spiral/flower/mandala/phyllotaxis saíam iguais para qualquer seed e leaf/branch/
// wave/flow variavam só no ruído, dentro do mesmo contorno.

import { TAU, f, pt, snoise, pickOne, contourRadius } from '../core/utils.js';
import { state, PALETTES } from '../core/state.js';

/**
 * Folha simétrica com base em (x, y), apontando para o ângulo a: dois arcos cúbicos que se
 * encontram na ponta. `wid` é a meia-largura relativa ao comprimento; o ruído entorta de leve.
 * @returns {string} atributo d
 */
function leafPath(x, y, a, len, wid, bend = 0) {
  const [tx, ty] = pt(x, y, len, a + bend * 0.3);
  const side = s => {
    const [p1x, p1y] = pt(x, y, len * 0.35, a + s * Math.atan(wid * 2.2));
    const [p2x, p2y] = pt(x, y, len * 0.8, a + s * Math.atan(wid * 1.1) + bend * 0.2);
    return [p1x, p1y, p2x, p2y];
  };
  const [a1, b1, a2, b2] = side(-1), [c1, d1, c2, d2] = side(1);
  return `M ${f(x)} ${f(y)} C ${f(a1)} ${f(b1)} ${f(a2)} ${f(b2)} ${f(tx)} ${f(ty)} C ${f(c2)} ${f(d2)} ${f(c1)} ${f(d1)} ${f(x)} ${f(y)} Z`;
}

/** Linha central (nervura) de uma folha de leafPath, com `k` nervuras laterais. */
function veins(x, y, a, len, wid, k, SO) {
  const out = [];
  const [tx, ty] = pt(x, y, len * 0.92, a);
  out.push(`<line x1="${f(x)}" y1="${f(y)}" x2="${f(tx)}" y2="${f(ty)}" ${SO}/>`);
  for (let i = 1; i <= k; i++) {
    const t = i / (k + 1), [mx, my] = pt(x, y, len * t, a);
    for (const s of [-1, 1]) {
      const [ex, ey] = pt(mx, my, len * wid * (1 - t) * 0.9, a + s * 0.9);
      out.push(`<line x1="${f(mx)}" y1="${f(my)}" x2="${f(ex)}" y2="${f(ey)}" ${SO}/>`);
    }
  }
  return out;
}

/** Caule curvo (Bézier quadrática) de (x0, y0) a (x1, y1), arqueado `bow` para o lado. */
function stem(x0, y0, x1, y1, bow, SO) {
  const mx = (x0 + x1) / 2 + bow, my = (y0 + y1) / 2;
  return `<path d="M ${f(x0)} ${f(y0)} Q ${f(mx)} ${f(my)} ${f(x1)} ${f(y1)}" ${SO}/>`;
}

/**
 * Folhas. O seed escolhe o arranjo — radial (o de antes) · folha única com nervuras · par num
 * caule · ramo com folhas alternadas · leque saindo de um ponto — e o formato (lanceolada · oval ·
 * larga). Symmetry = quantas folhas no radial e no leque; Complexity = nervuras e folhas do ramo.
 */
export function genOrganicLeaf(cx, cy, sz, comp, sym, rnd, SO, FG, sw) {
  const parts = [];
  const arr = pickOne(['radial', 'single', 'pair', 'sprig', 'fan'], rnd);
  const wid = pickOne([0.2, 0.32, 0.45], rnd);
  const n = Math.round(3 + sym * 4), vk = comp > 0.4 ? 2 + Math.round(comp * 4) : 0;
  const leaf = (x, y, a, len) => {
    const bend = snoise(x / sz * 1.3, y / sz * 1.3) * 0.6;
    parts.push(`<path d="${leafPath(x, y, a, len, wid, bend)}" ${SO}/>`);
    if (vk) parts.push(...veins(x, y, a + bend * 0.3, len, wid, Math.max(1, Math.round(vk * len / sz)), SO));
  };
  if (arr === 'radial') {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU - Math.PI / 2, nLen = snoise(Math.cos(a) * 2.4 + 0.5, Math.sin(a) * 2.4 + 0.5) * 0.5;
      leaf(cx, cy, a, sz * (0.4 + nLen * 0.1));
    }
    parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(sz * 0.05)}" ${FG}/>`);
  } else if (arr === 'single') {
    const a = -Math.PI / 2 + (rnd() - 0.5) * 0.9, [bx, by] = pt(cx, cy, sz * 0.46, a + Math.PI);
    parts.push(stem(bx, by, ...pt(bx, by, sz * 0.12, a + Math.PI), 0, SO));
    leaf(bx, by, a, sz * 0.92);
  } else if (arr === 'pair') {
    const bx = cx, by = cy + sz * 0.46, jy = cy + sz * 0.05;
    parts.push(stem(bx, by, cx, jy, sz * 0.08 * (rnd() < 0.5 ? -1 : 1), SO));
    const spread = 0.6 + rnd() * 0.5;
    for (const s of [-1, 1]) leaf(cx, jy, -Math.PI / 2 + s * spread, sz * 0.52);
    parts.push(`<circle cx="${f(cx)}" cy="${f(jy)}" r="${f(sz * 0.04)}" ${FG}/>`);
  } else if (arr === 'sprig') {
    const k = 4 + Math.round(comp * 6), bow = sz * 0.25 * (rnd() < 0.5 ? -1 : 1);
    const x0 = cx, y0 = cy + sz * 0.48, x1 = cx, y1 = cy - sz * 0.48, mx = cx + bow;
    parts.push(`<path d="M ${f(x0)} ${f(y0)} Q ${f(mx)} ${f(cy)} ${f(x1)} ${f(y1)}" ${SO}/>`);
    for (let i = 1; i <= k; i++) {
      const t = i / (k + 1), u = 1 - t;
      const px = u * u * x0 + 2 * u * t * mx + t * t * x1, py = u * u * y0 + 2 * u * t * cy + t * t * y1;
      const s = i % 2 ? 1 : -1;
      leaf(px, py, -Math.PI / 2 + s * 1.0, sz * 0.32 * (1 - t * 0.55));
    }
  } else {
    const bx = cx, by = cy + sz * 0.42, span = 2.2;
    for (let i = 0; i < n; i++) leaf(bx, by, -Math.PI / 2 - span / 2 + (n === 1 ? span / 2 : i * span / (n - 1)), sz * 0.8);
    parts.push(`<circle cx="${f(bx)}" cy="${f(by)}" r="${f(sz * 0.04)}" ${FG}/>`);
  }
  return parts.join('\n');
}

/**
 * Pontos de uma espiral do centro (x, y) para fora: arquimediana (r cresce linear) ou
 * logarítmica (r cresce em proporção, como a concha). `dir` = sentido; o ruído ondula o raio.
 */
function spiralPts(x, y, R, turns, dir, a0, mode, steps) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, a = a0 + dir * t * turns * TAU;
    const r = (mode === 'log' ? R * Math.exp(3.2 * (t - 1)) * Math.min(1, t * 8) : R * t) * (1 + snoise(Math.cos(a) * 1.5, Math.sin(a) * 1.5 + t) * 0.05);
    pts.push(pt(x, y, r, a));
  }
  return pts;
}
const polyline = pts => 'M ' + pts.map(p => `${f(p[0])} ${f(p[1])}`).join(' L ');

/**
 * Espiral. O seed escolhe a composição — disco (uma ou duas espirais, como antes) · náutilo
 * (espiral logarítmica fora do centro, com septos) · báculo de samambaia (caule que se enrola no
 * alto) · voluta dupla em S · trio de espirais de tamanhos diferentes — e o sentido.
 * Complexity = voltas e detalhe.
 */
export function genOrganicSpiral(cx, cy, sz, comp, rnd, SO, FG, sw) {
  const parts = [];
  const form = pickOne(['disc', 'nautilus', 'fiddlehead', 'double', 'trio'], rnd);
  const dir = rnd() < 0.5 ? 1 : -1, turns = 2 + comp * 4, steps = Math.round(80 + comp * 120);
  const FILL2 = `fill="none" stroke="${PALETTES[state.pal].fill}" stroke-width="${sw * 0.6}"`;
  if (form === 'disc') {
    const mode = pickOne(['arch', 'log'], rnd);
    parts.push(`<path d="${polyline(spiralPts(cx, cy, sz * 0.48, turns, dir, 0, mode, steps))}" ${SO}/>`);
    if (comp > 0.4) parts.push(`<path d="${polyline(spiralPts(cx, cy, sz * 0.48, turns, dir, Math.PI, mode, steps))}" ${FILL2}/>`);
  } else if (form === 'nautilus') {
    const x = cx + sz * 0.16 * dir, y = cy + sz * 0.08, R = sz * 0.68;
    const pts = spiralPts(x, y, R, 1.6, dir, Math.PI * 0.2, 'log', steps);
    parts.push(`<path d="${polyline(pts)}" ${SO}/>`);
    const septa = 5 + Math.round(comp * 7);
    for (let i = 1; i <= septa; i++) {
      const p = pts[Math.round(steps * (0.35 + 0.65 * i / septa))], [qx, qy] = [x + (p[0] - x) * 0.55, y + (p[1] - y) * 0.55];
      parts.push(`<path d="M ${f(qx)} ${f(qy)} Q ${f((qx + p[0]) / 2 + (p[1] - y) * 0.08)} ${f((qy + p[1]) / 2 - (p[0] - x) * 0.08)} ${f(p[0])} ${f(p[1])}" ${SO}/>`);
    }
  } else if (form === 'fiddlehead') {
    const sx = cx + sz * 0.12 * dir, sy = cy - sz * 0.2, R = sz * 0.26;
    const coil = spiralPts(sx, sy, R, 1.5 + comp, dir, Math.PI / 2 * dir, 'arch', steps);
    parts.push(`<path d="${polyline(coil)}" ${SO}/>`);
    const end = coil[coil.length - 1];
    parts.push(`<path d="M ${f(cx - sz * 0.05 * dir)} ${f(cy + sz * 0.48)} C ${f(cx - sz * 0.25 * dir)} ${f(cy + sz * 0.1)} ${f(end[0] - sz * 0.2 * dir)} ${f(end[1] + sz * 0.2)} ${f(end[0])} ${f(end[1])}" ${SO}/>`);
    if (comp > 0.3) for (let i = 1; i <= 3; i++) { const t = i / 4, yy = cy + sz * (0.45 - t * 0.5); parts.push(`<path d="${leafPath(cx - sz * 0.12 * dir * (1 - t), yy, (dir > 0 ? Math.PI : 0) + 0.4 * dir, sz * 0.14, 0.3)}" ${SO}/>`); }
  } else if (form === 'double') {
    const R = sz * 0.32, d = sz * 0.32;
    const L = spiralPts(cx - d, cy, R, turns * 0.6, dir, 0, 'arch', steps), Rr = spiralPts(cx + d, cy, R, turns * 0.6, dir, Math.PI, 'arch', steps);
    parts.push(`<path d="${polyline(L)}" ${SO}/>`, `<path d="${polyline(Rr)}" ${SO}/>`);
    const a = L[L.length - 1], b = Rr[Rr.length - 1];
    parts.push(`<path d="M ${f(a[0])} ${f(a[1])} C ${f(cx)} ${f(a[1] - sz * 0.3)} ${f(cx)} ${f(b[1] + sz * 0.3)} ${f(b[0])} ${f(b[1])}" ${SO}/>`);
  } else {
    const sizes = [0.42, 0.3, 0.22].map(k => k * sz * (0.85 + rnd() * 0.3));
    let a = rnd() * TAU;
    sizes.forEach((R, i) => {
      const [x, y] = pt(cx, cy, sz * 0.48 - R, a);
      parts.push(`<path d="${polyline(spiralPts(x, y, R, 1.5 + comp * 2, i % 2 ? -dir : dir, a, 'arch', Math.round(steps / 2)))}" ${SO}/>`);
      a += TAU / 3 + (rnd() - 0.5) * 0.6;
    });
    parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(sz * 0.03)}" ${FG}/>`);
  }
  return parts.join('\n');
}

/**
 * Galho. O seed escolhe o hábito de crescimento — ereto (o de antes) · inclinado · chorão
 * (os ramos pendem) · coral (do centro para todos os lados) · trepadeira (deitada, ondulando) — e o
 * remate das pontas (nada · bolinhas · folhinhas). Complexity = profundidade e abertura.
 */
export function genOrganicBranch(cx, cy, sz, comp, rnd, SO, FG, sw) {
  const parts = [];
  const habit = pickOne(['upright', 'leaning', 'weeping', 'coral', 'vine'], rnd);
  const tip = pickOne(['none', 'dots', 'leaves'], rnd);
  const lean = rnd() < 0.5 ? -1 : 1;
  const stroke = PALETTES[state.pal].stroke;
  const droop = habit === 'weeping' ? 0.38 : 0, wander = habit === 'vine' ? 0.5 : 0;
  const ends = [];
  function branch(bx, by, angle, len, depth) {
    if (depth <= 0 || len < sz * 0.04) { ends.push([bx, by, angle]); return; }
    const ex = bx + Math.cos(angle) * len, ey = by + Math.sin(angle) * len;
    parts.push(`<line x1="${f(bx)}" y1="${f(by)}" x2="${f(ex)}" y2="${f(ey)}" stroke="${stroke}" stroke-width="${f(sw * (depth / 5))}" fill="none"/>`);
    const spread = 0.4 + comp * 0.5, bias = habit === 'leaning' ? lean * 0.12 : 0;
    // chorão: cada nível puxa o ângulo para baixo (+π/2); trepadeira: o ruído desvia o rumo
    const pull = a => a + droop * Math.sin(Math.PI / 2 - a) * 0.9 + wander * snoise(ex / sz * 2, ey / sz * 2);
    branch(ex, ey, pull(angle - spread + bias), len * (0.6 + rnd() * 0.15), depth - 1);
    branch(ex, ey, pull(angle + spread + bias), len * (0.6 + rnd() * 0.15), depth - 1);
    if (comp > 0.5 && depth < 3 && rnd() > 0.5) branch(ex, ey, angle, len * 0.5, depth - 1);
  }
  const maxDepth = 3 + Math.round(comp * 3);
  if (habit === 'coral') {
    const k = 3 + Math.round(rnd() * 2), a0 = rnd() * TAU;
    for (let i = 0; i < k; i++) branch(cx, cy, a0 + i * TAU / k, sz * 0.24, maxDepth - 1);
  } else if (habit === 'vine') {
    branch(cx - sz * 0.48, cy + sz * 0.1 * lean, -0.15 * lean, sz * 0.32, maxDepth);
  } else if (habit === 'leaning') {
    branch(cx - lean * sz * 0.3, cy + sz * 0.45, -Math.PI / 2 + lean * 0.55, sz * 0.36, maxDepth);
  } else if (habit === 'weeping') {
    branch(cx, cy + sz * 0.48, -Math.PI / 2, sz * 0.42, maxDepth);
  } else {
    branch(cx, cy + sz * 0.4, -Math.PI / 2, sz * 0.4, maxDepth);
  }
  if (tip !== 'none') for (const [x, y, a] of ends) {
    if (tip === 'dots') parts.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(sz * 0.018)}" ${FG}/>`);
    else parts.push(`<path d="${leafPath(x, y, a, sz * 0.07, 0.35)}" ${FG}/>`);
  }
  return parts.join('\n');
}

/** Pétala do formato sorteado, da base (x, y) para o ângulo a. */
function petalPath(x, y, a, len, shape) {
  if (shape === 'thin') return leafPath(x, y, a, len, 0.14);
  if (shape === 'pointed') return leafPath(x, y, a, len, 0.3);
  const w = shape === 'heart' ? 0.62 : 0.5;
  const [ex, ey] = pt(x, y, len, a), [c1x, c1y] = pt(x, y, len * 0.85, a - w), [c2x, c2y] = pt(x, y, len * 0.85, a + w);
  if (shape === 'heart') { const [nx, ny] = pt(x, y, len * 0.78, a); return `M ${f(x)} ${f(y)} C ${f(c1x)} ${f(c1y)} ${f(ex)} ${f(ey)} ${f(nx)} ${f(ny)} C ${f(ex)} ${f(ey)} ${f(c2x)} ${f(c2y)} ${f(x)} ${f(y)} Z`; }
  return `M ${f(x)} ${f(y)} C ${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(x)} ${f(y)} Z`.replace(`C ${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(x)} ${f(y)}`, `C ${f(c1x)} ${f(c1y)} ${f(ex)} ${f(ey)} ${f(ex)} ${f(ey)} C ${f(ex)} ${f(ey)} ${f(c2x)} ${f(c2y)} ${f(x)} ${f(y)}`);
}

/**
 * Flor. O seed escolhe a forma — corola vista de cima (a de antes) · corola dobrada (duas
 * camadas) · flor no caule com folha · tulipa vista de lado · ramalhete de três — e o formato da
 * pétala (redonda · pontuda · fina · coração). Complexity = quantas pétalas.
 */
export function genOrganicFlower(cx, cy, sz, n, comp, rnd, SO, FG, FG2, sw) {
  const parts = [];
  const form = pickOne(['bloom', 'double', 'stem', 'cup', 'cluster'], rnd);
  const shape = pickOne(['round', 'pointed', 'thin', 'heart'], rnd);
  const petals = Math.round(4 + comp * 8), bg = PALETTES[state.pal].bg;
  const bloom = (x, y, len, k, rot = 0) => {
    for (let i = 0; i < k; i++) parts.push(`<path d="${petalPath(x, y, (i / k) * TAU - Math.PI / 2 + rot, len, shape)}" ${i % 2 === 0 ? SO : FG}/>`);
    parts.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(len * 0.24)}" ${FG}/>`, `<circle cx="${f(x)}" cy="${f(y)}" r="${f(len * 0.1)}" fill="${bg}"/>`);
  };
  const turn = rnd() * TAU / petals; // giro da corola (contínuo)
  if (form === 'bloom') bloom(cx, cy, sz * (0.34 + rnd() * 0.1), petals, turn);
  else if (form === 'double') { bloom(cx, cy, sz * 0.46, petals, turn); bloom(cx, cy, sz * 0.26, petals, turn + Math.PI / petals); }
  else if (form === 'stem') {
    const fx = cx + sz * (rnd() - 0.5) * 0.4, fy = cy - sz * 0.22, bow = sz * (0.06 + rnd() * 0.12) * (rnd() < 0.5 ? -1 : 1);
    parts.push(stem(cx, cy + sz * 0.48, fx, fy, bow, SO));
    const s = rnd() < 0.5 ? -1 : 1;
    parts.push(`<path d="${leafPath(cx + bow * 0.4, cy + sz * 0.18, -Math.PI / 2 + s * 1.0, sz * 0.3, 0.32)}" ${SO}/>`);
    bloom(fx, fy, sz * 0.26, petals, turn);
  } else if (form === 'cup') {
    const bx = cx, by = cy + sz * 0.02, L = sz * 0.6;
    parts.push(stem(cx, cy + sz * 0.48, bx, by, sz * 0.06, SO));
    parts.push(`<path d="${leafPath(cx, cy + sz * 0.4, -Math.PI / 2 - 0.5, sz * 0.38, 0.22)}" ${SO}/>`);
    for (const [a, k] of [[-Math.PI / 2 - 0.45, 0.9], [-Math.PI / 2 + 0.45, 0.9], [-Math.PI / 2, 1]]) parts.push(`<path d="${petalPath(bx, by, a, L * k, shape === 'thin' ? 'pointed' : shape)}" ${k === 1 ? FG : SO}/>`);
  } else {
    const base = [cx, cy + sz * 0.48], a0 = -Math.PI / 2;
    [[-0.5, 0.36], [0, 0.42], [0.5, 0.32]].map(([da, k]) => [da + (rnd() - 0.5) * 0.3, k * (0.85 + rnd() * 0.3)]).forEach(([da, k]) => {
      const [fx, fy] = pt(cx, cy + sz * 0.1, sz * k, a0 + da);
      parts.push(stem(base[0], base[1], fx, fy, sz * 0.04 * da, SO));
      bloom(fx, fy, sz * 0.2, Math.max(5, petals - 2));
    });
  }
  return parts.join('\n');
}

/**
 * Mandala orgânica (gerador próprio desde v0.13.0; antes era a genMandala geométrica com n = 8).
 * O seed escolhe o contorno (círculo · oval · lobado · estrela suave) e, anel a anel, o motivo
 * (pétalas · contas · festões · gavinha ondulada · folhinhas tangentes). Symmetry = quantas
 * repetições por anel; Complexity = quantos anéis.
 */
export function genOrganicMandala(cx, cy, sz, comp, sym, rnd, SO, FG, FG2, sw) {
  const parts = [];
  const contour = pickOne(['circle', 'ellipse', 'lobed', 'star'], rnd);
  const form = pickOne(['full', 'full', 'half'], rnd); // meia mandala = sol nascente sobre uma base
  const n = 5 + Math.round(sym * 7), rings = 2 + Math.round(comp * 3);
  const R = sz * 0.48 * pickOne([1, 0.74], rnd), tall = rnd() < 0.5;
  if (form === 'half') cy += R * 0.45;
  const keep = a => form !== 'half' || Math.sin(a) <= 0.02;
  const rFn = contour === 'ellipse' ? contourRadius('ellipse', R, tall ? { sx: 0.7, sy: 1 } : { sx: 1, sy: 0.7 })
    : contour === 'lobed' ? contourRadius('star', R, { k: n, amp: 0.12 })
    : contour === 'star' ? contourRadius('star', R, { k: n, amp: 0.3 }) : contourRadius('circle', R);
  const ring = (t, N = 96) => 'M ' + Array.from({ length: N + 1 }, (_, i) => -Math.PI / 2 + i * TAU / N).filter(keep).sort((p, q) => (form === 'half' ? (((p + TAU) % TAU) - ((q + TAU) % TAU)) : 0)).map(a => pt(cx, cy, rFn(a) * t, a).map(f).join(' ')).join(' L ') + ' Z';
  parts.push(`<path d="${ring(1)}" ${SO}/>`);
  for (let i = rings; i >= 1; i--) {
    const t = i / (rings + 0.6), gap = R / (rings + 0.6);
    const motif = pickOne(['petals', 'beads', 'scallops', 'vine', 'leaves'], rnd);
    for (let j = 0; j < (motif === 'beads' ? n * 2 : n); j++) {
      const k = motif === 'beads' ? n * 2 : n, a = -Math.PI / 2 + (j + (i % 2) * 0.5) * TAU / k, r = rFn(a) * t;
      if (!keep(a) || !keep(a + TAU / k)) continue;
      const [x, y] = pt(cx, cy, r, a);
      if (motif === 'petals') parts.push(`<path d="${leafPath(...pt(cx, cy, r - gap * 0.9, a), a, gap * 0.95, 0.35)}" ${j % 2 ? FG : SO}/>`);
      else if (motif === 'beads') parts.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(gap * 0.14)}" ${FG}/>`);
      else if (motif === 'leaves') parts.push(`<path d="${leafPath(x, y, a + Math.PI / 2, gap * 0.8, 0.3)}" ${SO}/>`);
      else if (motif === 'scallops') {
        const a2 = a + TAU / k, [x2, y2] = pt(cx, cy, rFn(a2) * t, a2), [mx, my] = pt(cx, cy, rFn(a + TAU / k / 2) * t + gap * 0.45, a + TAU / k / 2);
        parts.push(`<path d="M ${f(x)} ${f(y)} Q ${f(mx)} ${f(my)} ${f(x2)} ${f(y2)}" ${SO}/>`);
      }
    }
    if (motif === 'vine') {
      const N = 120, d = 'M ' + Array.from({ length: N + 1 }, (_, q) => -Math.PI / 2 + q * TAU / N).filter(keep).sort((p, q) => (form === 'half' ? (((p + TAU) % TAU) - ((q + TAU) % TAU)) : 0)).map(a => pt(cx, cy, rFn(a) * t + Math.sin(a * n) * gap * 0.25, a).map(f).join(' ')).join(' L ') + (form === 'half' ? '' : ' Z');
      parts.push(`<path d="${d}" ${SO}/>`);
    }
  }
  parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 0.08)}" ${FG}/>`);
  return parts.join('\n');
}

/**
 * Ondas. O seed escolhe a orientação (horizontal · vertical · diagonal), a extensão (página toda ·
 * faixa central · metade) e o comprimento de onda; o ruído continua ondulando cada linha como antes.
 * Complexity = quantas linhas e quanto ruído.
 */
export function genWave(x, cy, w, h, comp, rnd, SO, FG, sw) {
  const parts = [];
  const orient = pickOne(['horizontal', 'horizontal', 'vertical', 'diagonal'], rnd);
  const extent = pickOne(['full', 'band', 'half'], rnd);
  const fmul = pickOne([0.6, 1, 1.6], rnd), side = rnd() < 0.5 ? -1 : 1;
  const stroke = PALETTES[state.pal].stroke;
  const mx = x + w / 2, my = cy;
  // eixo u (ao longo da onda) e v (através), girados conforme a orientação
  const ang = orient === 'vertical' ? Math.PI / 2 : orient === 'diagonal' ? -Math.PI / 4 : 0, cu = Math.cos(ang), su = Math.sin(ang);
  const L = orient === 'diagonal' ? Math.hypot(w, h) : orient === 'vertical' ? h : w, Across = orient === 'vertical' ? w : h;
  const map = (u, v) => [mx + u * cu - v * su, my + u * su + v * cu];
  const waves = 2 + Math.round(comp * 5);
  const span = extent === 'full' ? Across * 0.8 : Across * 0.34, off = extent === 'half' ? side * Across * 0.25 : 0;
  const amp = Math.min(Across * 0.08 + comp * Across * 0.12, span / waves * 1.4);
  for (let wv = 0; wv < waves; wv++) {
    const v0 = off + (waves === 1 ? 0 : -span / 2 + wv * span / (waves - 1));
    const freq = (1 + wv * 0.5) * fmul, steps = 120;
    let d = '';
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, u = -L / 2 + L * t;
      const nd = snoise(t * 3.8, wv * 2.1 + 0.6) * amp * (0.22 + comp * 0.28);
      const [px, py] = map(u, v0 + Math.sin(t * TAU * freq + wv * 0.7) * amp * 0.5 + nd);
      d += (i ? ' L ' : 'M ') + `${f(px)} ${f(py)}`;
    }
    parts.push(`<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${f(sw * (1 - wv * 0.1))}"/>`);
  }
  return parts.join('\n');
}

/**
 * Filotaxia (ângulo áureo ≈ 137,5°, como no girassol). O seed escolhe o envelope — disco (o de
 * antes) · anel com miolo vazio · girassol (disco menor + coroa de pétalas) · oval · setor
 * (mordido) — e o perfil do ponto (igual · cresce para fora · diminui). Complexity = densidade;
 * Symmetry = alternância de cor e anéis-guia.
 */
export function genPhyllotaxis(cx, cy, sz, comp, sym, rnd, SO, FG, FG2, sw) {
  const parts = [];
  const env = pickOne(['disc', 'ring', 'sunflower', 'oval', 'sector', 'pair'], rnd);
  if (env === 'pair') {
    // duas cabeças menores, lado a lado ou empilhadas — cada uma é um disco de filotaxia
    const vert = rnd() < 0.5, k = 0.48;
    return [-1, 1].map(s => genPhyllotaxisHead(cx + (vert ? 0 : s * sz * 0.5), cy + (vert ? s * sz * 0.5 : 0), sz * k, comp * 0.7, sym, rnd, SO, FG, sw)).join('\n');
  }
  const prof = pickOne(['even', 'grow', 'shrink'], rnd);
  const count = Math.round(60 + comp * 220), golden = Math.PI * (3 - Math.sqrt(5));
  const spread = sz * (env === 'sunflower' ? 0.3 : 0.47 * pickOne([1, 1, 0.72], rnd)), dotR = Math.max(sz * 0.008, sz * (0.018 - 0.007 * comp));
  const altStep = Math.round(2 + sym * 5), ringCount = Math.round(1 + sym * 4);
  const sy = env === 'oval' ? 0.62 : 1, rot = rnd() * TAU, cut = 4.0 + rnd() * 0.8;
  const stroke = PALETTES[state.pal].stroke;
  for (let i = 0; i < count; i++) {
    const t = i / count;
    if (env === 'ring' && t < 0.3) continue;
    const r = spread * Math.sqrt(t), a = i * golden;
    if (env === 'sector' && ((a % TAU) + TAU) % TAU > cut) continue;
    const nr = snoise(Math.cos(a) * 1.9 + 0.3, Math.sin(a) * 1.9 + 0.7) * sz * 0.016;
    const lx = (r + nr) * Math.cos(a), ly = (r + nr) * Math.sin(a) * sy;
    const x = cx + lx * Math.cos(rot) - ly * Math.sin(rot), y = cy + lx * Math.sin(rot) + ly * Math.cos(rot);
    const k = prof === 'grow' ? 0.5 + t * 1.3 : prof === 'shrink' ? 1.6 - t * 1.2 : 1;
    parts.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(dotR * k)}" ${i % altStep === 0 ? FG : SO}/>`);
  }
  if (env === 'sunflower') {
    const np = pickOne([13, 21, 34], rnd);
    for (let i = 0; i < np; i++) { const a = i * TAU / np, [bx, by] = pt(cx, cy, spread * 1.02, a); parts.push(`<path d="${leafPath(bx, by, a, sz * 0.17, 0.3)}" ${i % 2 ? SO : FG}/>`); }
  } else if (env !== 'sector') {
    for (let ring = 1; ring <= ringCount; ring++) {
      const r = spread * Math.sqrt(ring / ringCount) * 0.97;
      parts.push(env === 'oval'
        ? `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r)}" ry="${f(r * sy)}" transform="rotate(${f(rot * 180 / Math.PI)} ${f(cx)} ${f(cy)})" fill="none" stroke="${stroke}" stroke-width="${sw * 0.22}" opacity="0.22"/>`
        : `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="none" stroke="${stroke}" stroke-width="${sw * 0.22}" opacity="0.22"/>`);
    }
  }
  if (env !== 'ring') {
    parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(sz * 0.035)}" ${FG}/>`);
    parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(sz * 0.013)}" fill="${PALETTES[state.pal].bg}"/>`);
  }
  return parts.join('\n');
}

/** Uma cabeça de filotaxia simples (disco), usada pelo envelope 'pair' de genPhyllotaxis. */
function genPhyllotaxisHead(cx, cy, sz, comp, sym, rnd, SO, FG, sw) {
  const parts = [], count = Math.round(40 + comp * 160), golden = Math.PI * (3 - Math.sqrt(5));
  const dotR = Math.max(sz * 0.012, sz * (0.026 - 0.01 * comp)), altStep = Math.round(2 + sym * 5);
  for (let i = 0; i < count; i++) {
    const r = sz * 0.9 * Math.sqrt(i / count), a = i * golden, nr = snoise(Math.cos(a) * 1.9 + cx * 0.01, Math.sin(a) * 1.9) * sz * 0.02;
    parts.push(`<circle cx="${f(cx + (r + nr) * Math.cos(a))}" cy="${f(cy + (r + nr) * Math.sin(a))}" r="${f(dotR)}" ${i % altStep === 0 ? FG : SO}/>`);
  }
  parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(sz * 0.06)}" ${FG}/>`);
  return parts.join('\n');
}

/**
 * Flow Field: partículas seguem um campo de direções do Simplex Noise e traçam curvas. O seed
 * escolhe o ENVELOPE onde elas vivem (disco · quadrado · oval · faixa · anel) e a escala do campo
 * (curvas largas · médias · miúdas). Complexity = densidade; Symmetry = 1–8 cópias girando em
 * torno do centro. Tudo num <path> só (subpaths via M), para o SVG continuar enxuto (DEC-013).
 */
export function genFlowField(cx, cy, sz, comp, sym, rnd, SO, FG, sw) {
  const env = pickOne(['disc', 'disc', 'square', 'oval', 'band', 'ring'], rnd);
  const scale = pickOne([0.6, 0.9, 1.6], rnd);
  const folds = 1 + Math.round(sym * 7);
  const total = Math.round(30 + comp * 90), perFold = Math.max(4, Math.round(total / folds));
  const steps = Math.round(40 + comp * 80), stepLen = sz * 0.015;
  /** O ponto local (x, y) está dentro do envelope? */
  const inside = (x, y) => {
    if (env === 'square') return Math.abs(x) <= sz * 0.9 && Math.abs(y) <= sz * 0.9;
    if (env === 'oval') return (x * x) / (sz * sz) + (y * y) / (sz * sz * 0.36) <= 1;
    if (env === 'band') return Math.abs(y) <= sz * 0.32 && Math.abs(x) <= sz;
    const r2 = x * x + y * y; return r2 <= sz * sz && (env !== 'ring' || r2 >= sz * sz * 0.3);
  };
  const lines = [], seeds = [];
  for (let p = 0; p < perFold; p++) {
    let x = 0, y = 0, ok = false;
    for (let tries = 0; tries < 12 && !ok; tries++) { x = (rnd() * 2 - 1) * sz * 0.95; y = (rnd() * 2 - 1) * sz * 0.95; ok = inside(x, y); }
    if (!ok) continue;
    const pts = [[x, y]];
    for (let s = 0; s < steps; s++) {
      const theta = snoise(x / sz * scale, y / sz * scale) * Math.PI;
      x += Math.cos(theta) * stepLen; y += Math.sin(theta) * stepLen;
      if (!inside(x, y)) break;
      pts.push([x, y]);
    }
    if (pts.length < 3) continue;
    lines.push(pts);
    if (p % 4 === 0) seeds.push(pts[0]);
  }
  let d = '';
  const dots = [];
  for (let k = 0; k < folds; k++) {
    const rot = k * TAU / folds, c = Math.cos(rot), s = Math.sin(rot);
    const tx = q => f(cx + q[0] * c - q[1] * s), ty = q => f(cy + q[0] * s + q[1] * c);
    for (const pts of lines) {
      d += `M ${tx(pts[0])} ${ty(pts[0])}`;
      for (let i = 2; i < pts.length; i += 2) d += ` L ${tx(pts[i])} ${ty(pts[i])}`;
      if ((pts.length - 1) % 2 === 1) { const q = pts[pts.length - 1]; d += ` L ${tx(q)} ${ty(q)}`; }
      d += ' ';
    }
    for (const q of seeds) dots.push(`<circle cx="${tx(q)}" cy="${ty(q)}" r="${f(sz * 0.012)}" ${FG}/>`);
  }
  return [`<path d="${d.trim()}" ${SO} stroke-linecap="round" stroke-linejoin="round"/>`, ...dots].join('\n');
}
