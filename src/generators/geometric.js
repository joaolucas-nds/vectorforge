// Gerado a partir de vectorforge.html v0.2.0 (F3 esbuild). F5 lote 2 (DEC-018): cada gerador
// recebe ESCOLHAS semeadas (variante de motivo, arranjo, acabamento) — o desenho original de
// cada um continua sendo uma das variantes. Complexity segue sendo densidade; Symmetry, eixos.
// Piloto do esqueleto semeado (DEC-020): na mandala e no símbolo, o seed escolhe também o CONTORNO.


import { TAU, f, pt, polyPath, starPath, pickOne, polygramPath, contourRadius, contourPath } from '../core/utils.js';
import { state, PALETTES } from '../core/state.js';


/**
 * Mandala de anéis de pétalas. Reusada por Celta (medallion), Orgânico (mandala), pelo fallback
 * do dispatcher e pelo Text→Form SEM variação: só quem passa `vary = true` (o Geométrico) recebe
 * as escolhas semeadas. ESQUELETO (DEC-020): contorno (círculo · polígono de n lados · estrela
 * ondulada · oval largo · oval alto), escala (0,8 · 1 · 1,12), espaçamento dos anéis (igual ·
 * apertado no miolo · apertado na borda) e ±2 anéis. DETALHE (DEC-018): a pétala de CADA anel
 * (gota · triângulo · concha · pipa), anéis escalonados ou não, o anel-guia (círculo · polígono,
 * só no contorno circular) e o miolo (estrela · polígono · anéis).
 * Symmetry = pétalas por anel (n); Complexity = quantidade de anéis (layers).
 * @param {boolean} [vary=false] - liga as escolhas semeadas (só o Geométrico liga)
 * @returns {string} elementos SVG
 */
export function genMandala(cx, cy, sz, n, layers, comp, rnd, SO, FG, FG2, sw, vary = false) {
  const parts = [];
  const stagger = vary && rnd() < 0.5;
  const ringKind = vary ? pickOne(['circle', 'polygon'], rnd) : 'circle';
  const coreKind = vary ? pickOne(['star', 'poly', 'rings'], rnd) : 'star';
  const contour = vary ? pickOne(['circle', 'polygon', 'star', 'wide', 'tall'], rnd) : 'circle';
  const scale = vary ? pickOne([0.8, 1, 1.12], rnd) : 1;
  const spacing = vary ? pickOne(['even', 'inner', 'outer'], rnd) : 'even';
  if (vary) layers = Math.max(2, layers + pickOne([-2, -1, 0, 1, 2], rnd));
  const R = sz * 0.48 * scale;
  const rFn = contour === 'polygon' ? contourRadius('polygon', R, { k: n, rot: -Math.PI / 2 + Math.PI / n })
    : contour === 'star' ? contourRadius('star', R, { k: Math.max(3, Math.round(n / 2)), amp: 0.28, rot: -Math.PI / 2 })
    : contour === 'wide' ? contourRadius('ellipse', R, { sx: 1.12, sy: 0.78 })
    : contour === 'tall' ? contourRadius('ellipse', R, { sx: 0.78, sy: 1.12 })
    : contourRadius('circle', R);
  // fração radial: com espaçamento igual, as contas são as do original (mesma ordem de operações,
  // para Celta/Orgânico saírem byte a byte iguais); «inner»/«outer» curvam a distribuição
  const ex = spacing === 'inner' ? 0.7 : 1.5;
  const tip = (a, t) => spacing === 'even' ? rFn(a) * t : rFn(a) * Math.pow(t, ex);
  const base = (a, l) => l === 0 ? sz * 0.015 * scale : spacing === 'even' ? rFn(a) * l / (layers + 1) : rFn(a) * Math.pow(l / (layers + 1), ex);
  for (let l = 0; l < layers; l++) {
    const t = (l + 1) / (layers + 1);
    const petal = vary ? pickOne(['drop', 'pointed', 'shell', 'kite'], rnd) : 'drop';
    const off = stagger && l % 2 === 1 ? Math.PI / n : 0; // anéis ímpares meio passo girados

    // Petal ring
    for (let i = 0; i < n; i++) {
      const a1 = (i / n) * TAU - Math.PI / 2 + off;
      const a2 = ((i + 1) / n) * TAU - Math.PI / 2 + off;
      const aM = (a1 + a2) / 2;
      const [tx, ty] = pt(cx, cy, tip(aM, t), aM);
      const [b1x, b1y] = pt(cx, cy, base(a1, l), a1);
      const [b2x, b2y] = pt(cx, cy, base(a2, l), a2);
      const d = l % 2 === 0 ? SO : FG;
      if (petal === 'pointed') {
        parts.push(`<path d="M ${f(b1x)} ${f(b1y)} L ${f(tx)} ${f(ty)} L ${f(b2x)} ${f(b2y)} Z" ${d}/>`);
      } else if (petal === 'shell') {
        parts.push(`<path d="M ${f(b1x)} ${f(b1y)} Q ${f(tx)} ${f(ty)} ${f(b2x)} ${f(b2y)}" ${SO}/>`);
      } else if (petal === 'kite') {
        const mr = (base(aM, l) + tip(aM, t)) / 2;
        const [k1x, k1y] = pt(cx, cy, mr, a1 + (a2 - a1) * 0.2);
        const [k2x, k2y] = pt(cx, cy, mr, a2 - (a2 - a1) * 0.2);
        const [bx, by] = pt(cx, cy, base(aM, l), aM);
        parts.push(`<path d="M ${f(bx)} ${f(by)} L ${f(k1x)} ${f(k1y)} L ${f(tx)} ${f(ty)} L ${f(k2x)} ${f(k2y)} Z" ${d}/>`);
      } else {
        parts.push(`<path d="M ${f(b1x)} ${f(b1y)} Q ${f(tx)} ${f(ty)} ${f(b2x)} ${f(b2y)} Q ${f(cx + (b2x - cx) * 0.1)} ${f(cy + (b2y - cy) * 0.1)} ${f(b1x)} ${f(b1y)}" ${d}/>`);
      }
    }
    // anel-guia: segue o contorno; no círculo, o lote 2 ainda sorteia círculo ou polígono
    if (contour !== 'circle') parts.push(`<path d="${contourPath(cx, cy, rFn, spacing === 'even' ? t : Math.pow(t, ex), 72, -Math.PI / 2 + off)}" ${SO}/>`);
    else if (ringKind === 'polygon') parts.push(`<path d="${polyPath(cx, cy, tip(0, t), n, -Math.PI / 2 + off)}" ${SO}/>`);
    else parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(tip(0, t))}" ${SO}/>`);
  }
  const sR = sz * 0.055, sR2 = sz * 0.022;
  if (coreKind === 'poly') parts.push(`<path d="${polyPath(cx, cy, sR, n)}" ${FG}/>`);
  else if (coreKind === 'rings') {
    parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(sR * 1.4)}" ${SO}/>`);
    parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(sR)}" ${FG}/>`);
  } else parts.push(`<path d="${starPath(cx, cy, sR, sR2, n)}" ${FG}/>`);
  parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(sz * 0.016)}" fill="${PALETTES[state.pal].bg}"/>`);
  return parts.join('\n');
}

/**
 * Moldura geométrica. O seed escolhe o canto (roseta · quadrados girados · anéis · polígono
 * estrelado), o motivo das bordas (polígonos · estrelas · círculos · ziguezague) e o filete
 * (simples · duplo). Symmetry = lados/pontas dos motivos.
 * Esqueleto (lote B1, DEC-027): a caixa (página inteira · recuada · retrato · paisagem · quadrada ·
 * anel circular, em `geoRingFrame`) e a parte desenhada (completa · só os cantos · só as barras).
 * @returns {string} elementos SVG
 */
export function genGeoFrame(x, y, w, h, comp, sym, rnd, SO, FG, sw) {
  const parts = [];
  const cornerKind = pickOne(['rosette', 'squares', 'rings', 'polygram'], rnd);
  const edgeKind = pickOne(['polys', 'stars', 'circles', 'zigzag'], rnd);
  const lineKind = pickOne(['single', 'double'], rnd);
  // Lote B1 (DEC-027): o ESQUELETO — a caixa (página inteira · recuada · retrato · paisagem · quadrada ·
  // anel circular) e a parte desenhada (completa · só os cantos · só as barras de cima e de baixo)
  const box = pickOne(['full', 'inset', 'portrait', 'landscape', 'square', 'ring'], rnd);
  const part = pickOne(['all', 'corners', 'bars'], rnd);
  const n = Math.round(4 + sym * 4);
  if (box === 'ring') return geoRingFrame(x + w / 2, y + h / 2, Math.min(w, h) * 0.42, n, cornerKind, edgeKind, lineKind, SO, FG);
  const W0 = w, H0 = h;
  if (box === 'inset') { w = W0 * 0.76; h = H0 * 0.76; }
  else if (box === 'portrait') w = W0 * 0.62;
  else if (box === 'landscape') h = H0 * 0.6;
  else if (box === 'square') w = h = Math.min(W0, H0) * 0.7;
  const tx = x + (W0 - w) / 2, ty = y + (H0 - h) / 2;
  const m = 14;
  /** Um filete: retângulo inteiro, ou só as linhas de cima e de baixo (parte «barras»). */
  const fillet = (k) => part === 'bars'
    ? `<line x1="${k}" y1="${k}" x2="${f(w - k)}" y2="${k}" ${SO}/>\n<line x1="${k}" y1="${f(h - k)}" x2="${f(w - k)}" y2="${f(h - k)}" ${SO}/>`
    : `<rect x="${k}" y="${k}" width="${f(w - 2 * k)}" height="${f(h - 2 * k)}" ${SO}/>`;
  if (part !== 'corners') {
    parts.push(fillet(m));
    if (lineKind === 'double') parts.push(fillet(m + 6));
  }
  /** Fecha: o desenho vai num <g translate> quando a caixa não é a página inteira. */
  const done = () => tx || ty ? `<g transform="translate(${f(tx)} ${f(ty)})">\n${parts.join('\n')}\n</g>` : parts.join('\n');
  const cR = Math.min(w, h) * 0.09;
  for (const [bx, by] of [[m, m], [w - m, m], [w - m, h - m], [m, h - m]]) {
    if (cornerKind === 'squares') {
      parts.push(`<path d="${polyPath(bx, by, cR, 4, 0)}" ${SO}/>`);
      parts.push(`<path d="${polyPath(bx, by, cR, 4, Math.PI / 4)}" ${SO}/>`);
      parts.push(`<path d="${polyPath(bx, by, cR * 0.4, 4, Math.PI / 4)}" ${FG}/>`);
    } else if (cornerKind === 'rings') {
      for (const k of [1, 0.7, 0.4]) parts.push(`<circle cx="${bx}" cy="${by}" r="${f(cR * k)}" ${SO}/>`);
      parts.push(`<circle cx="${bx}" cy="${by}" r="${f(cR * 0.16)}" ${FG}/>`);
    } else if (cornerKind === 'polygram') {
      parts.push(`<path d="${polyPath(bx, by, cR, n)}" ${SO}/>`);
      parts.push(`<path d="${polygramPath(bx, by, cR, Math.max(5, n), 2)}" ${SO}/>`);
    } else {
      parts.push(`<circle cx="${bx}" cy="${by}" r="${f(cR)}" ${SO}/>`);
      parts.push(`<path d="${starPath(bx, by, cR * 0.72, cR * 0.3, n)}" ${SO}/>`);
      parts.push(`<circle cx="${bx}" cy="${by}" r="${f(cR * 0.16)}" ${FG}/>`);
    }
  }
  const unit = cR * 1.7;
  /** Um motivo da borda centrado em (px, py). */
  const motif = (px, py) => {
    if (edgeKind === 'stars') return `<path d="${starPath(px, py, unit * 0.3, unit * 0.13, n)}" ${SO}/>`;
    if (edgeKind === 'circles') return `<circle cx="${f(px)}" cy="${f(py)}" r="${f(unit * 0.22)}" ${SO}/>`;
    return `<path d="${polyPath(px, py, unit * 0.28, n)}" ${SO}/>`;
  };
  const useW = w - 2 * m - 2 * cR * 1.2;
  const nP = Math.max(2, Math.floor(useW / unit));
  const pSx = (w - nP * unit) / 2;
  const useH = h - 2 * m - 2 * cR * 1.2;
  const nPH = Math.max(2, Math.floor(useH / unit));
  const pSy = (h - nPH * unit) / 2;
  if (part === 'corners') return done();
  if (edgeKind === 'zigzag') {
    // um ziguezague contínuo por lado, um dente por unidade
    const amp = unit * 0.22;
    for (const py of [m, h - m]) {
      const pts = Array.from({ length: nP * 2 + 1 }, (_, i) => `${f(pSx + i * unit / 2)},${f(py + (i % 2 ? amp : -amp))}`);
      parts.push(`<polyline points="${pts.join(' ')}" ${SO}/>`);
    }
    if (part === 'all') for (const px of [m, w - m]) {
      const pts = Array.from({ length: nPH * 2 + 1 }, (_, i) => `${f(px + (i % 2 ? amp : -amp))},${f(pSy + i * unit / 2)}`);
      parts.push(`<polyline points="${pts.join(' ')}" ${SO}/>`);
    }
    return done();
  }
  for (let i = 0; i < nP; i++) {
    const px = pSx + (i + 0.5) * unit;
    for (const py of [m, h - m]) parts.push(motif(px, py));
  }
  if (part === 'all') for (let i = 0; i < nPH; i++) {
    const py2 = pSy + (i + 0.5) * unit;
    for (const px2 of [m, w - m]) parts.push(motif(px2, py2));
  }
  return done();
}

/**
 * Moldura geométrica em ANEL (lote B1, DEC-027): círculo simples ou duplo de raio R, com o motivo da
 * borda repetido ao redor e o motivo de canto nos quatro pontos cardeais. Mesmas escolhas da moldura
 * retangular (canto, borda, filete), passadas por quem chama.
 * @returns {string} elementos SVG
 */
function geoRingFrame(cx, cy, R, n, cornerKind, edgeKind, lineKind, SO, FG) {
  const parts = [`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R)}" ${SO}/>`];
  if (lineKind === 'double') parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R - 6)}" ${SO}/>`);
  const cR = R * 0.18, unit = cR * 1.7;
  const k = Math.max(8, Math.floor(TAU * R / unit));
  for (let i = 0; i < k; i++) {
    const a = -Math.PI / 2 + (i + 0.5) * TAU / k;
    if (Math.abs(Math.sin(2 * a)) < 0.22) continue; // deixa livre o lugar dos medalhões cardeais
    const [px, py] = pt(cx, cy, R, a);
    if (edgeKind === 'stars') parts.push(`<path d="${starPath(px, py, unit * 0.3, unit * 0.13, n)}" ${SO}/>`);
    else if (edgeKind === 'circles') parts.push(`<circle cx="${f(px)}" cy="${f(py)}" r="${f(unit * 0.22)}" ${SO}/>`);
    else if (edgeKind === 'zigzag') { const [qx, qy] = pt(cx, cy, R + unit * 0.22 * (i % 2 ? 1 : -1), a); parts.push(`<circle cx="${f(qx)}" cy="${f(qy)}" r="${f(unit * 0.08)}" ${FG}/>`); }
    else parts.push(`<path d="${polyPath(px, py, unit * 0.28, n)}" ${SO}/>`);
  }
  for (let i = 0; i < 4; i++) {
    const [bx, by] = pt(cx, cy, R, -Math.PI / 2 + i * Math.PI / 2);
    if (cornerKind === 'squares') { parts.push(`<path d="${polyPath(bx, by, cR, 4, 0)}" ${SO}/>`, `<path d="${polyPath(bx, by, cR * 0.4, 4, Math.PI / 4)}" ${FG}/>`); }
    else if (cornerKind === 'rings') { for (const s of [1, 0.6]) parts.push(`<circle cx="${f(bx)}" cy="${f(by)}" r="${f(cR * s)}" ${SO}/>`); parts.push(`<circle cx="${f(bx)}" cy="${f(by)}" r="${f(cR * 0.2)}" ${FG}/>`); }
    else if (cornerKind === 'polygram') parts.push(`<path d="${polygramPath(bx, by, cR, Math.max(5, n), 2)}" ${SO}/>`);
    else { parts.push(`<circle cx="${f(bx)}" cy="${f(by)}" r="${f(cR)}" ${SO}/>`, `<path d="${starPath(bx, by, cR * 0.72, cR * 0.3, n)}" ${SO}/>`); }
  }
  return parts.join('\n');
}

/**
 * Estrela em camadas. O seed escolhe o desenho de cada camada (estrela comum · polígono
 * estrelado {n/k} · estrela e polígono alternados), o giro entre camadas (progressivo · nenhum ·
 * meio passo alternado) e o miolo (disco · polígono · anel). Symmetry = pontas (n);
 * Complexity = camadas e profundidade das pontas.
 * @returns {string} elementos SVG
 */
export function genGeoStar(cx, cy, sz, n, layers, comp, rnd, SO, FG, FG2, sw) {
  const parts = [];
  const kind = n >= 5 ? pickOne(['star', 'polygram', 'alternate'], rnd) : pickOne(['star', 'alternate'], rnd);
  // o {n/k} com giro progressivo vira um emaranhado (visto no contact sheet): ele usa meio passo
  const rotPick = pickOne(['progressive', 'none', 'half'], rnd);
  const rotKind = kind === 'polygram' && rotPick === 'progressive' ? 'half' : rotPick;
  const coreKind = pickOne(['disc', 'poly', 'ring'], rnd);
  // salto do {n/k}: entre 2 e o maior que ainda forma estrela
  const k = 2 + Math.floor(rnd() * Math.max(1, Math.floor((n - 1) / 2) - 1));
  // Lote B1 (DEC-027): o ESQUELETO — arranjo (única · constelação · trio em fila · rosa-dos-ventos ·
  // emoldurada) e escala; cada estrela do arranjo repete as escolhas de motivo acima.
  const arrange = pickOne(['single', 'constellation', 'row', 'compass', 'framed'], rnd);
  const scale = pickOne([0.65, 0.85, 1], rnd);
  /** Uma estrela completa (camadas + miolo) centrada em (sx, sy), com «tamanho» s. */
  const star = (sx, sy, s, lay) => {
    for (let l = lay; l >= 0; l--) {
      const r1 = s * 0.48 * (l + 1) / (lay + 1);
      const r2 = r1 * (0.35 + comp * 0.2);
      const rot = rotKind === 'progressive' ? l * Math.PI / (n * 2) : rotKind === 'half' ? (l % 2) * Math.PI / n : 0;
      const d = l % 2 === 0 ? SO : FG;
      if (kind === 'polygram') parts.push(`<path d="${polygramPath(sx, sy, r1, n, k, -Math.PI / 2 + rot)}" ${SO}/>`);
      else if (kind === 'alternate' && l % 2 === 1) parts.push(`<path d="${polyPath(sx, sy, r2 * 1.6, n, -Math.PI / 2 + rot)}" ${d}/>`);
      else parts.push(`<path d="${starPath(sx, sy, r1, r2, n, -Math.PI / 2 + rot)}" ${d}/>`);
    }
    if (coreKind === 'poly') parts.push(`<path d="${polyPath(sx, sy, s * 0.06, n)}" ${FG}/>`);
    else if (coreKind === 'ring') {
      parts.push(`<circle cx="${f(sx)}" cy="${f(sy)}" r="${f(s * 0.07)}" ${SO}/>`);
      parts.push(`<circle cx="${f(sx)}" cy="${f(sy)}" r="${f(s * 0.035)}" ${FG}/>`);
    } else parts.push(`<circle cx="${f(sx)}" cy="${f(sy)}" r="${f(s * 0.05)}" ${FG}/>`);
  };
  const S = sz * scale;
  if (arrange === 'constellation') {
    // estrela central e satélites num anel: 4 ou 6, conforme a simetria da estrela
    const m = n % 2 === 0 && n >= 6 ? 6 : 4;
    star(cx, cy, S * 0.55, layers);
    for (let i = 0; i < m; i++) { const [px, py] = pt(cx, cy, S * 0.4, -Math.PI / 2 + i * TAU / m); star(px, py, S * 0.2, Math.min(1, layers)); }
  } else if (arrange === 'row') {
    star(cx, cy, S * 0.5, layers);
    for (const s of [-1, 1]) star(cx + s * S * 0.42, cy, S * 0.3, Math.min(2, layers));
  } else if (arrange === 'compass') {
    // rosa-dos-ventos: quatro pontas longas e finas por trás da estrela, mais quatro curtas nas diagonais
    parts.push(`<path d="${starPath(cx, cy, S * 0.5, S * 0.06, 4)}" ${SO}/>`);
    parts.push(`<path d="${starPath(cx, cy, S * 0.32, S * 0.05, 4, -Math.PI / 4)}" ${SO}/>`);
    star(cx, cy, S * 0.5, Math.max(0, layers - 1));
  } else if (arrange === 'framed') {
    // emoldurada: o polígono de n lados por fora, com um ponto em cada vértice
    parts.push(`<path d="${polyPath(cx, cy, S * 0.5, n)}" ${SO}/>`);
    for (let i = 0; i < n; i++) { const [px, py] = pt(cx, cy, S * 0.5, -Math.PI / 2 + i * TAU / n); parts.push(`<circle cx="${f(px)}" cy="${f(py)}" r="${f(S * 0.025)}" ${FG}/>`); }
    star(cx, cy, S * 0.8, layers);
  } else star(cx, cy, S, layers);
  return parts.join('\n');
}

/**
 * Símbolo geométrico: contorno, figura inscrita, raios e nós. ESQUELETO (DEC-020): contorno
 * (círculo · polígono · estrela ondulada · losango · oval largo), órbita dos nós (no contorno ·
 * satélites por fora, ligados por haste · por dentro) e escala (0,82 · 1 · 1,12); a figura e os
 * nós seguem o contorno. DETALHE (DEC-018): traço do contorno (simples · polígono · duplo), a
 * figura (polígono · estrela · {n/2}), os raios (aos vértices · aos lados · nenhum), os nós
 * (disco · polígono · nenhum) e o miolo (disco · anel · polígono). Symmetry = lados (n).
 * @returns {string} elementos SVG
 */
export function genGeoSymbol(cx, cy, sz, comp, sym, rnd, SO, FG, FG2, sw) {
  const parts = [];
  const n = Math.round(3 + sym * 5);
  const outerKind = pickOne(['circle', 'polygon', 'double'], rnd);
  const innerKind = n >= 5 ? pickOne(['polygon', 'star', 'polygram'], rnd) : pickOne(['polygon', 'star'], rnd);
  const spokeKind = pickOne(['vertices', 'midpoints', 'none'], rnd);
  const nodeKind = pickOne(['disc', 'poly', 'none'], rnd);
  const coreKind = pickOne(['disc', 'ring', 'poly'], rnd);
  const contour = pickOne(['circle', 'polygon', 'star', 'lozenge', 'wide'], rnd);
  const orbit = pickOne(['on', 'out', 'in'], rnd);
  const S = sz * pickOne([0.82, 1, 1.12], rnd);
  const rFn = contour === 'polygon' ? contourRadius('polygon', S * 0.48, { k: n, rot: -Math.PI / 2 + Math.PI / n })
    : contour === 'star' ? contourRadius('star', S * 0.48, { k: n, amp: 0.3, rot: -Math.PI / 2 })
    : contour === 'lozenge' ? contourRadius('lozenge', S * 0.48, { sx: 0.68, sy: 1.05 })
    : contour === 'wide' ? contourRadius('ellipse', S * 0.48, { sx: 1.1, sy: 0.72 })
    : contourRadius('circle', S * 0.48);
  const fig = a => rFn(a) * 0.875; // a figura inscrita (0,42 de 0,48 no original) segue o contorno
  const P = (r, a) => pt(cx, cy, r, a);
  const ang = i => (i / n) * TAU - Math.PI / 2;
  const V = Array.from({ length: n }, (_, i) => P(fig(ang(i)), ang(i)));
  const line = (p, q) => `<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}" ${SO}/>`;
  const poly = pts => 'M ' + pts.map(p => `${f(p[0])} ${f(p[1])}`).join(' L ') + ' Z';

  // contorno: no círculo, o traço do lote 2 (simples · polígono · duplo); nos outros, o próprio contorno
  if (contour === 'circle' && outerKind === 'polygon') parts.push(`<path d="${polyPath(cx, cy, S * 0.48, n, -Math.PI / 2 + Math.PI / n)}" ${SO}/>`);
  else if (contour === 'circle') parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(S * 0.48)}" ${SO}/>`);
  else parts.push(`<path d="${contourPath(cx, cy, rFn)}" ${SO}/>`);
  if (outerKind === 'double') parts.push(contour === 'circle' ? `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(S * 0.45)}" ${SO}/>` : `<path d="${contourPath(cx, cy, rFn, 0.94)}" ${SO}/>`);

  // figura inscrita
  if (innerKind === 'star') parts.push(`<path d="${poly(V.flatMap((v, i) => [v, P(fig(ang(i) + Math.PI / n) * 0.5, ang(i) + Math.PI / n)]))}" ${SO}/>`);
  else if (innerKind === 'polygram') {
    // {n/2}: liga cada vértice ao segundo seguinte; com n par, dois laços
    const g = n % 2 === 0 ? 2 : 1, len = n / g;
    parts.push(`<path d="${Array.from({ length: g }, (_, s) => poly(Array.from({ length: len }, (_, i) => V[(s + i * 2) % n]))).join(' ')}" ${SO}/>`);
  } else parts.push(`<path d="${poly(V)}" ${SO}/>`);

  for (let i = 0; i < n; i++) {
    const a = ang(i), v = V[i];
    if (spokeKind === 'vertices') parts.push(line([cx, cy], v));
    else if (spokeKind === 'midpoints') { const w = V[(i + 1) % n]; parts.push(line([cx, cy], [(v[0] + w[0]) / 2, (v[1] + w[1]) / 2])); }
    // órbita: onde ficam os nós
    const node = orbit === 'out' ? P(rFn(a) * 1.15, a) : orbit === 'in' ? P(fig(a) * 0.55, a) : v;
    if (orbit === 'out' && nodeKind !== 'none') parts.push(line(v, node));
    if (nodeKind === 'disc') parts.push(`<circle cx="${f(node[0])}" cy="${f(node[1])}" r="${f(S * 0.04)}" ${FG}/>`);
    else if (nodeKind === 'poly') parts.push(`<path d="${polyPath(node[0], node[1], S * 0.05, n, a)}" ${FG}/>`);
  }
  if (coreKind === 'ring') {
    parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(S * 0.14)}" ${SO}/>`);
    parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(S * 0.08)}" ${FG}/>`);
  } else if (coreKind === 'poly') parts.push(`<path d="${polyPath(cx, cy, S * 0.14, n)}" ${FG}/>`);
  else parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(S * 0.14)}" ${FG}/>`);
  return parts.join('\n');
}
