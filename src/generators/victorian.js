// Gerado a partir de vectorforge.html v0.2.0 (F3 esbuild). F5 lote 3 (DEC-019): medalhão e
// moldura recebem ESCOLHAS semeadas (o desenho original de cada um continua sendo uma das
// variantes). A coroa (`genVicWreath`) só variava o tamanho das folhas até o lote B2. Flourish e
// cartouche do Vitoriano vêm de `baroque.js`, com `style = 'victorian'`.
// Lote B2 (DEC-028): medalhão, moldura e coroa sorteiam também o ESQUELETO (escala, montagem, caixa,
// parte, forma da coroa).


import { TAU, f, pt, polyPath, starPath, pickOne } from '../core/utils.js';


/**
 * Arco recortado em gomos ao redor de um círculo, como um path só.
 * @returns {string} atributo d
 */
function scallopRing(cx, cy, r, k) {
  const p = Array.from({ length: k }, (_, i) => pt(cx, cy, r, (i / k) * TAU - Math.PI / 2));
  let d = `M ${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 1; i <= k; i++) { const q = p[i % k]; const ch = Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]); d += ` A ${f(ch * 0.6)} ${f(ch * 0.6)} 0 0 1 ${f(q[0])} ${f(q[1])}`; }
  return d + ' Z';
}

/**
 * Medalhão vitoriano: anéis concêntricos, bordadura e miolo. O seed escolhe o anel (círculo
 * com octógono · círculo recortado · círculo com contas), a bordadura (cachos · laçadas · flor
 * de três pétalas) e o miolo (estrela · roseta · quadrifólio). Symmetry = peças da bordadura;
 * Complexity = quantidade de anéis.
 * Esqueleto (lote B2, DEC-028): a escala e a MONTAGEM em volta (nenhuma · pendurado por fita com laço ·
 * camafeu oval alto · quadro quadrado com cantoneiras).
 * @returns {string} elementos SVG
 */
export function genVicMedallion(cx, cy, sz, layers, comp, sym, rnd, SO, FG, FG2, sw) {
  const parts = [];
  const ringKind = pickOne(['octagon', 'scallop', 'beaded'], rnd);
  const borderKind = pickOne(['curls', 'loops', 'fleur'], rnd);
  const centerKind = pickOne(['star', 'rosette', 'quatrefoil'], rnd);
  const mount = pickOne(['none', 'hung', 'cameo', 'square'], rnd);
  const S0 = sz;
  sz *= pickOne([0.5, 0.75, 1], rnd);
  if (mount === 'hung') cy += S0 * 0.08; // a fita e o laço ocupam o alto: o medalhão desce um pouco
  const n = Math.round(8 + sym * 8);
  const rings = 2 + Math.round(comp * 3);
  for (let i = rings; i >= 1; i--) {
    const r = sz * 0.48 * i / rings;
    parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" ${SO}/>`);
    if (ringKind === 'scallop') parts.push(`<path d="${scallopRing(cx, cy, r * 0.9, 16)}" ${SO}/>`);
    else if (ringKind === 'beaded') for (let k = 0; k < 24; k++) { const [px, py] = pt(cx, cy, r * 0.9, k * TAU / 24); parts.push(`<circle cx="${f(px)}" cy="${f(py)}" r="${f(sz * 0.008)}" ${FG}/>`); }
    else parts.push(`<path d="${polyPath(cx, cy, r * 0.9, 8, Math.PI / 8)}" ${SO}/>`);
  }
  const bR = sz * 0.48;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU - Math.PI / 2;
    if (borderKind === 'loops') {
      // laçada: argola fora do anel com uma conta dentro
      const [lx, ly] = pt(cx, cy, bR * 1.04, a);
      parts.push(`<circle cx="${f(lx)}" cy="${f(ly)}" r="${f(sz * 0.035)}" ${SO}/>`);
      parts.push(`<circle cx="${f(lx)}" cy="${f(ly)}" r="${f(sz * 0.012)}" ${FG}/>`);
      continue;
    }
    if (borderKind === 'fleur') {
      // flor de três pétalas: pétala central cheia apontando para fora e duas laterais em curva
      const [bx, by] = pt(cx, cy, bR * 0.96, a), [tx, ty] = pt(cx, cy, bR * 1.14, a);
      const [l1x, l1y] = pt(cx, cy, bR * 1.05, a - 0.09), [l2x, l2y] = pt(cx, cy, bR * 1.05, a + 0.09);
      const [s1x, s1y] = pt(cx, cy, bR * 1.08, a - 0.16), [s2x, s2y] = pt(cx, cy, bR * 1.08, a + 0.16);
      parts.push(`<path d="M ${f(bx)} ${f(by)} Q ${f(l1x)} ${f(l1y)} ${f(tx)} ${f(ty)} Q ${f(l2x)} ${f(l2y)} ${f(bx)} ${f(by)} Z" ${FG}/>`);
      parts.push(`<path d="M ${f(bx)} ${f(by)} Q ${f(l1x)} ${f(l1y)} ${f(s1x)} ${f(s1y)} M ${f(bx)} ${f(by)} Q ${f(l2x)} ${f(l2y)} ${f(s2x)} ${f(s2y)}" ${SO}/>`);
      continue;
    }
    const [bx2, by2] = pt(cx, cy, bR * 0.88, a);
    const [ex2, ey2] = pt(cx, cy, bR * 1.08, a + TAU / (n * 2));
    const cpx = (bx2 + ex2) / 2 + Math.cos(a + Math.PI / 2) * sz * 0.12;
    const cpy = (by2 + ey2) / 2 + Math.sin(a + Math.PI / 2) * sz * 0.12;
    parts.push(`<path d="M ${f(bx2)} ${f(by2)} Q ${f(cpx)} ${f(cpy)} ${f(ex2)} ${f(ey2)}" ${SO}/>`);
    parts.push(`<circle cx="${f(ex2)}" cy="${f(ey2)}" r="3.5" ${SO}/>`);
    parts.push(`<circle cx="${f(ex2)}" cy="${f(ey2)}" r="1.4" ${FG}/>`);
  }
  if (centerKind === 'rosette') {
    for (let k = 0; k < 8; k++) { const [px, py] = pt(cx, cy, sz * 0.075, k * TAU / 8); parts.push(`<circle cx="${f(px)}" cy="${f(py)}" r="${f(sz * 0.03)}" ${SO}/>`); }
    parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(sz * 0.045)}" ${FG}/>`);
  } else if (centerKind === 'quatrefoil') {
    for (let k = 0; k < 4; k++) { const [px, py] = pt(cx, cy, sz * 0.05, k * TAU / 4); parts.push(`<circle cx="${f(px)}" cy="${f(py)}" r="${f(sz * 0.05)}" ${SO}/>`); }
    parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(sz * 0.025)}" ${FG}/>`);
  } else parts.push(`<path d="${starPath(cx, cy, sz * 0.1, sz * 0.04, 8)}" ${FG}/>`);
  // Montagem (esqueleto): o que segura ou emoldura o medalhão
  if (mount === 'hung') {
    const top = cy - bR * 1.12, s = S0 * 0.06, by = cy - S0 * 0.5;
    parts.push(`<path d="M ${f(cx - s * 0.5)} ${f(top)} L ${f(cx)} ${f(by)} L ${f(cx + s * 0.5)} ${f(top)}" ${SO}/>`);
    parts.push(`<path d="M ${f(cx)} ${f(by)} C ${f(cx - s * 1.6)} ${f(by - s)} ${f(cx - s * 1.6)} ${f(by + s)} ${f(cx)} ${f(by)} C ${f(cx + s * 1.6)} ${f(by - s)} ${f(cx + s * 1.6)} ${f(by + s)} ${f(cx)} ${f(by)} Z" ${SO}/>`);
    parts.push(`<circle cx="${f(cx)}" cy="${f(by)}" r="${f(s * 0.3)}" ${FG}/>`);
  } else if (mount === 'cameo') {
    for (const k of [1, 0.94]) parts.push(`<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(bR * 1.25 * k)}" ry="${f(S0 * 0.49 * k)}" ${SO}/>`);
  } else if (mount === 'square') {
    const hs = Math.min(bR * 1.3, S0 * 0.49);
    parts.push(`<rect x="${f(cx - hs)}" y="${f(cy - hs)}" width="${f(hs * 2)}" height="${f(hs * 2)}" ${SO}/>`);
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) parts.push(`<path d="${polyPath(cx + sx * hs, cy + sy * hs, S0 * 0.03, 4, 0)}" ${FG}/>`);
  }
  return parts.join('\n');
}

/**
 * Moldura vitoriana. O seed escolhe o canto (roseta · quadrifólio · leque), o motivo das bordas
 * de cima e de baixo (arabesco · contas · festões) e os filetes (três · dois · um).
 * Complexity = tamanho dos motivos.
 * Esqueleto (lote B2, DEC-028): a caixa (página inteira · recuada · retrato · paisagem · quadrada) e a
 * parte desenhada (completa · só os cantos · só as barras de cima e de baixo).
 * @returns {string} elementos SVG
 */
export function genVicFrame(x, y, w, h, comp, rnd, SO, FG, sw) {
  const parts = [];
  const cornerKind = pickOne(['rosette', 'quatrefoil', 'fan'], rnd);
  const edgeKind = pickOne(['flourish', 'beads', 'scallops'], rnd);
  const lineKind = pickOne(['triple', 'double', 'single'], rnd);
  const box = pickOne(['portrait', 'inset', 'full', 'landscape', 'square'], rnd);
  const part = pickOne(['corners', 'all', 'bars'], rnd);
  const W0 = w, H0 = h;
  if (box === 'inset') { w = W0 * 0.76; h = H0 * 0.76; }
  else if (box === 'portrait') w = W0 * 0.62;
  else if (box === 'landscape') h = H0 * 0.6;
  else if (box === 'square') w = h = Math.min(W0, H0) * 0.7;
  const tx = x + (W0 - w) / 2, ty = y + (H0 - h) / 2;
  const m = 12;
  const lines = lineKind === 'triple' ? [m, m + 4, m + 10] : lineKind === 'double' ? [m, m + 6] : [m];
  if (part !== 'corners') for (const d of lines) {
    parts.push(part === 'bars'
      ? `<line x1="${d}" y1="${d}" x2="${f(w - d)}" y2="${d}" ${SO}/>\n<line x1="${d}" y1="${f(h - d)}" x2="${f(w - d)}" y2="${f(h - d)}" ${SO}/>`
      : `<rect x="${d}" y="${d}" width="${f(w - 2 * d)}" height="${f(h - 2 * d)}" ${SO}/>`);
  }
  const cR = Math.min(w, h) * 0.08;
  for (const [bx, by] of [[m, m], [w - m, m], [w - m, h - m], [m, h - m]]) {
    if (cornerKind === 'quatrefoil') {
      for (let k = 0; k < 4; k++) { const [px, py] = pt(bx, by, cR * 0.45, k * TAU / 4 + Math.PI / 4); parts.push(`<circle cx="${f(px)}" cy="${f(py)}" r="${f(cR * 0.45)}" ${SO}/>`); }
      parts.push(`<circle cx="${bx}" cy="${by}" r="${f(cR * 0.18)}" ${FG}/>`);
    } else if (cornerKind === 'fan') {
      // leque de arcos concêntricos voltado para dentro da moldura
      const dx = bx < w / 2 ? 1 : -1, dy = by < h / 2 ? 1 : -1;
      for (const k of [1, 0.72, 0.44]) parts.push(`<path d="M ${f(bx + dx * cR * k)} ${by} A ${f(cR * k)} ${f(cR * k)} 0 0 ${dx * dy > 0 ? 1 : 0} ${bx} ${f(by + dy * cR * k)}" ${SO}/>`);
      parts.push(`<circle cx="${bx}" cy="${by}" r="${f(cR * 0.16)}" ${FG}/>`);
    } else {
      parts.push(`<circle cx="${bx}" cy="${by}" r="${f(cR)}" ${SO}/>`);
      parts.push(`<path d="${polyPath(bx, by, cR * 0.72, 8, Math.PI / 8)}" ${SO}/>`);
      parts.push(`<path d="${starPath(bx, by, cR * 0.52, cR * 0.2, 8)}" ${SO}/>`);
      parts.push(`<circle cx="${bx}" cy="${by}" r="${f(cR * 0.14)}" ${FG}/>`);
    }
  }
  // Flourishes on edges
  const fw = 24 + comp * 12, fh = 15 + comp * 7;
  const nF = part === 'corners' ? 0 : Math.max(2, Math.floor((w - 2 * (m + cR * 2 + 10)) / (fw + 12)));
  const fsx = (w - nF * (fw + 12) + 12) / 2;
  for (let i = 0; i < nF; i++) {
    const fcx = fsx + i * (fw + 12) + fw / 2;
    for (const [fy, fdir] of [[m + 3, -1], [h - m - 3, 1]]) {
      if (edgeKind === 'beads') {
        // contas para dentro da moldura (o arabesco original vai para fora)
        parts.push(`<circle cx="${f(fcx)}" cy="${f(fy - fdir * fh * 0.6)}" r="${f(2.5 + comp)}" ${SO}/>`);
        parts.push(`<circle cx="${f(fcx)}" cy="${f(fy - fdir * fh * 0.6)}" r="${f(1 + comp * 0.5)}" ${FG}/>`);
        continue;
      }
      if (edgeKind === 'scallops') {
        parts.push(`<path d="M ${f(fcx - fw / 2)} ${f(fy - fdir * 4)} A ${f(fw / 2)} ${f(fh * 0.7)} 0 0 ${fdir > 0 ? 1 : 0} ${f(fcx + fw / 2)} ${f(fy - fdir * 4)}" ${SO}/>`);
        continue;
      }
      parts.push(`<path d="M ${f(fcx)} ${fy} C ${f(fcx + fw * 0.14)} ${f(fy + fdir * fh * 0.5)} ${f(fcx + fw * 0.42)} ${f(fy + fdir * fh * 0.28)} ${f(fcx + fw * 0.28)} ${f(fy + fdir * fh)}" ${SO}/>`);
      parts.push(`<path d="M ${f(fcx)} ${fy} C ${f(fcx - fw * 0.14)} ${f(fy + fdir * fh * 0.5)} ${f(fcx - fw * 0.42)} ${f(fy + fdir * fh * 0.28)} ${f(fcx - fw * 0.28)} ${f(fy + fdir * fh)}" ${SO}/>`);
      parts.push(`<circle cx="${f(fcx)}" cy="${fy}" r="2" ${FG}/>`);
    }
  }
  return tx || ty ? `<g transform="translate(${f(tx)} ${f(ty)})">\n${parts.join('\n')}\n</g>` : parts.join('\n');
}

/**
 * Coroa vitoriana: folhas ao longo de um aro, com bagas e um miolo. Até a v0.14.0 só o tamanho das
 * folhas variava com o seed. Esqueleto (lote B2, DEC-028): a FORMA (fechada · aberta no alto com laço ·
 * meia coroa embaixo, os dois ramos se encontrando · oval), a escala e o miolo (estrela · laço · nenhum).
 * Complexity = quantidade de folhas.
 * @returns {string} elementos SVG
 */
export function genVicWreath(cx, cy, sz, comp, sym, rnd, SO, FG, FG2, sw) {
  const parts = [];
  const form = pickOne(['full', 'open', 'lower', 'oval'], rnd);
  const centerKind = pickOne(['star', 'bow', 'none'], rnd);
  sz *= pickOne([0.7, 0.85, 1], rnd);
  const n = Math.round(12 + comp * 16);
  const r = sz * 0.42;
  const [rx, ry] = form === 'oval' ? [r * 0.78, r * 1.15] : [r, r];
  // arco ocupado pelas folhas: a coroa aberta deixa um vão no alto; a meia coroa fica só embaixo
  const [a0, span] = form === 'open' ? [-Math.PI / 2 + 0.55, TAU - 1.1] : form === 'lower' ? [-0.15, Math.PI + 0.3] : [-Math.PI / 2, TAU];
  const k = form === 'lower' ? Math.round(n * 0.6) : n;
  for (let i = 0; i < k; i++) {
    const a = a0 + (form === 'full' || form === 'oval' ? i / k : i / (k - 1)) * span;
    const lx = cx + rx * Math.cos(a), ly = cy + ry * Math.sin(a);
    const rot = a + Math.PI / 4;
    const llen = sz * 0.1 + rnd() * sz * 0.05;
    const [ex, ey] = [lx + Math.cos(rot) * llen, ly + Math.sin(rot) * llen];
    const cp1x = lx + Math.cos(rot - 0.4) * llen * 0.5;
    const cp1y = ly + Math.sin(rot - 0.4) * llen * 0.5;
    parts.push(`<path d="M ${f(lx)} ${f(ly)} Q ${f(cp1x)} ${f(cp1y)} ${f(ex)} ${f(ey)}" ${SO}/>`);
    if (rnd() > 0.55) parts.push(`<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(sz * 0.018)}" ${FG}/>`);
  }
  // o aro: inteiro na fechada e na oval; um arco na aberta e na meia coroa
  if (form === 'full') parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.85)}" ${SO}/>`);
  else if (form === 'oval') parts.push(`<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx * 0.85)}" ry="${f(ry * 0.85)}" ${SO}/>`);
  else {
    const R = r * 0.85, b = a0 + span;
    parts.push(`<path d="M ${f(cx + R * Math.cos(a0))} ${f(cy + R * Math.sin(a0))} A ${f(R)} ${f(R)} 0 ${span > Math.PI ? 1 : 0} 1 ${f(cx + R * Math.cos(b))} ${f(cy + R * Math.sin(b))}" ${SO}/>`);
  }
  if (form === 'open') { // laço no vão de cima
    const s = sz * 0.06, by = cy - r * 1.02;
    parts.push(`<path d="M ${f(cx)} ${f(by)} C ${f(cx - s * 1.6)} ${f(by - s)} ${f(cx - s * 1.6)} ${f(by + s)} ${f(cx)} ${f(by)} C ${f(cx + s * 1.6)} ${f(by - s)} ${f(cx + s * 1.6)} ${f(by + s)} ${f(cx)} ${f(by)} Z" ${SO}/>`);
  }
  const ccy = form === 'lower' ? cy + r * 0.25 : cy;
  if (centerKind === 'star') parts.push(`<path d="${starPath(cx, ccy, sz * 0.12, sz * 0.05, 8)}" ${FG}/>`);
  else if (centerKind === 'bow') {
    const s = sz * 0.07;
    parts.push(`<path d="M ${f(cx)} ${f(ccy)} C ${f(cx - s * 1.6)} ${f(ccy - s)} ${f(cx - s * 1.6)} ${f(ccy + s)} ${f(cx)} ${f(ccy)} C ${f(cx + s * 1.6)} ${f(ccy - s)} ${f(cx + s * 1.6)} ${f(ccy + s)} ${f(cx)} ${f(ccy)} Z" ${FG}/>`);
  }
  return parts.join('\n');
}
