// src/core/stroke.js
// «Estilo do traço» e «Tremido» (DEC-034): mudam a linha do desenho por fora do gerador, em qualquer tipo.
// Trabalham sobre a string de SVG, elemento por elemento. O comprimento do tracejado e o vão do duplo
// saem da espessura do próprio elemento, para a miniatura (traço mais grosso) e as cópias do «Repetir»
// (traço compensado) ficarem com a mesma cara do desenho. O tremido move os pontos: quem abrir o arquivo
// noutro programa recebe a linha tremida de verdade, e não um filtro por cima da reta.

import { snoise, snoiseSetSeed, f } from './utils.js';
import { arcCenter, mul, parseTransform } from './silhouette.js';

/** Estilos de linha, na ordem dos botões. */
export const LINES = ['solid', 'dashed', 'dotted', 'double'];

const num = (tag, k) => { const m = tag.match(new RegExp(`\\s${k}="([^"]*)"`)); return m ? +m[1] : 0; };
const without = (attrs, keys) => attrs.replace(new RegExp(`\\s(?:${keys})="[^"]*"`, 'g'), '');
const GEOMETRY = 'd|cx|cy|r|rx|ry|x1|y1|x2|y2|x|y|width|height|points';

// ── Geometria: todo elemento vira pedaços de reta ou de curva ───────────────
// Pedaço: [[x, y], …] com 2 pontos (reta), 3 (quadrática) ou 4 (cúbica). Traçado: { p: pedaços, closed }.

/** Arco de elipse em cúbicas de até 45°. */
function arcPieces({ cx, cy, rx, ry, c, s, t1, dt }) {
  const n = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 4))), h = dt / n, k = 4 / 3 * Math.tan(h / 4), out = [];
  const at = (x, y) => [cx + c * x * rx - s * y * ry, cy + s * x * rx + c * y * ry];
  for (let i = 0; i < n; i++) {
    const a = t1 + i * h, b = a + h, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    out.push([at(ca, sa), at(ca - k * sa, sa + k * ca), at(cb + k * sb, sb - k * cb), at(cb, sb)]);
  }
  return out;
}
const oval = (cx, cy, rx, ry) => [{ p: arcPieces({ cx, cy, rx, ry, c: 1, s: 0, t1: 0, dt: 2 * Math.PI }), closed: true }];
/** Linha quebrada; fechada, inclui o lado que volta ao começo. */
const chain = (pts, closed) => [{ p: pts.slice(1).map((q, i) => [pts[i], q]).concat(closed ? [[pts.at(-1), pts[0]]] : []), closed }];

/** Atributo d com os comandos que os geradores usam (M L Q C A Z, absolutos); null se houver outro. */
function pathShapes(d) {
  const tk = d.match(/[a-z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || [], out = [];
  let i = 0, cmd = '', at = [0, 0], start = at, cur = null;
  const pt = () => [+tk[i++], +tk[i++]];
  const add = piece => { if (!cur) out.push(cur = { p: [], closed: false }); cur.p.push(piece); at = piece.at(-1); };
  while (i < tk.length) {
    if (/[a-z]/i.test(tk[i])) cmd = tk[i++];
    if (cmd === 'M') { at = start = pt(); cur = null; cmd = 'L'; }
    else if (cmd === 'L') add([at, pt()]);
    else if (cmd === 'Q') add([at, pt(), pt()]);
    else if (cmd === 'C') add([at, pt(), pt(), pt()]);
    else if (cmd === 'A') {
      const [rx, ry, rot, la, sw] = tk.slice(i, i + 5).map(Number); i += 5;
      const from = at, to = pt();
      if (!rx || !ry) add([from, to]);
      else for (const q of arcPieces(arcCenter(...from, rx, ry, rot, la, sw, ...to))) add(q);
      at = to; // o fim exato, sem o arredondamento do arco
    }
    else if (cmd === 'Z') {
      if (cur) { if (Math.hypot(at[0] - start[0], at[1] - start[1]) > 0.02) add([at, start]); cur.closed = true; }
      at = start; cur = null; cmd = '';
    }
    else return null;
  }
  return out;
}

/** Os traçados de um elemento, ou null quando ele não tem linha (texto, grupo). */
function shapes(name, tag) {
  const n = k => num(tag, k);
  if (name === 'path') return pathShapes(tag.match(/\sd="([^"]*)"/)?.[1] ?? '');
  if (name === 'circle') return oval(n('cx'), n('cy'), n('r'), n('r'));
  if (name === 'ellipse') return oval(n('cx'), n('cy'), n('rx'), n('ry'));
  if (name === 'line') return chain([[n('x1'), n('y1')], [n('x2'), n('y2')]], false);
  if (name === 'rect') { const x = n('x'), y = n('y'), w = n('width'), h = n('height'); return chain([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], true); }
  if (name === 'polyline' || name === 'polygon') {
    const v = (tag.match(/\spoints="([^"]*)"/)?.[1].match(/-?[\d.]+(?:e[-+]?\d+)?/gi) || []).map(Number), pts = [];
    for (let i = 0; i + 1 < v.length; i += 2) pts.push([v[i], v[i + 1]]);
    return pts.length > 1 ? chain(pts, name === 'polygon') : null;
  }
  return null;
}

/** Comprimento aproximado de um pedaço: a média entre a corda e os lados do controle. */
function pieceLength(p) {
  let sides = 0;
  for (let i = 1; i < p.length; i++) sides += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  return p.length === 2 ? sides : (sides + Math.hypot(p.at(-1)[0] - p[0][0], p.at(-1)[1] - p[0][1])) / 2;
}
/** Comprimento do traçado mais longo do elemento. */
const longest = list => Math.max(0, ...list.map(s => s.p.reduce((sum, p) => sum + pieceLength(p), 0)));

// ── Tremido ─────────────────────────────────────────────────────────────────

/** Divide um pedaço em n iguais (de Casteljau). Reta dividida vira cúbica, para o tremor sair curvo. */
function split(piece, n) {
  const mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], out = [];
  let q = piece.length === 2 ? [piece[0], mid(...piece, 1 / 3), mid(...piece, 2 / 3), piece[1]] : piece;
  for (let left = n; left > 1; left--) {
    const a = [q[0]], b = [q.at(-1)];
    for (let row = q; row.length > 1;) { row = row.slice(1).map((r, i) => mid(row[i], r, 1 / left)); a.push(row[0]); b.unshift(row.at(-1)); }
    out.push(a); q = b;
  }
  return [...out, q];
}

/**
 * Desloca o desenho por um campo suave de ruído, o mesmo para todos os elementos: linhas que se encontram
 * continuam se encontrando. Duas escalas: uma que entorta e outra, menor, que dá a mão insegura.
 */
function wobble(svg, amount, seed, W, H) {
  const base = Math.min(W, H), cell = base * 0.11, fine = cell * 0.3, amp = amount * base * 0.02, step = fine * 0.75;
  snoiseSetSeed(seed);
  /** Perto da borda do canvas o tremor diminui, senão a moldura sairia dele. */
  const room = (v, max) => Math.max(0, Math.min(1, Math.min(v, max - v) / (2 * amp)));
  const shift = (x, y) => {
    const k = amp * Math.min(room(x, W), room(y, H));
    return k ? [x + k * (0.75 * snoise(x / cell + 50, y / cell) + 0.25 * snoise(x / fine, y / fine + 90)),
      y + k * (0.75 * snoise(x / cell, y / cell + 170) + 0.25 * snoise(x / fine + 230, y / fine))] : [x, y];
  };
  const stack = [[1, 0, 0, 1, 0, 0]];
  return svg.replace(/<(\/?)(\w+)([^>]*?)(\/?)>/g, (tag, end, name, attrs, self) => {
    if (name === 'g') {
      if (end) { if (stack.length > 1) stack.pop(); } else if (!self) stack.push(mul(stack.at(-1), parseTransform(attrs)));
      return tag;
    }
    const list = end ? null : shapes(name, tag);
    if (!list) return tag;
    // O campo mora no canvas, não no grupo: o ponto vai até lá, anda e volta.
    const own = attrs.match(/\stransform="([^"]*)"/), m = own ? mul(stack.at(-1), parseTransform(own[1])) : stack.at(-1);
    const det = m[0] * m[3] - m[1] * m[2] || 1;
    const move = ([x, y]) => {
      const gx = m[0] * x + m[2] * y + m[4], gy = m[1] * x + m[3] * y + m[5], [px, py] = shift(gx, gy), dx = px - gx, dy = py - gy;
      return [f(x + (m[3] * dx - m[2] * dy) / det), f(y + (m[0] * dy - m[1] * dx) / det)];
    };
    // Conta e ponto pequenos andam inteiros: amassados, virariam borrão.
    const r = name === 'circle' ? num(tag, 'r') : 0;
    if (r && r < cell * 0.12) { const [cx, cy] = move([num(tag, 'cx'), num(tag, 'cy')]); return tag.replace(/\scx="[^"]*"/, ` cx="${cx}"`).replace(/\scy="[^"]*"/, ` cy="${cy}"`); }
    const scale = Math.sqrt(Math.abs(det));
    const d = list.map(({ p, closed }) => {
      const parts = p.flatMap(q => { const n = Math.ceil(pieceLength(q) * scale / step); return n > 1 ? split(q, n) : [q]; });
      let out = parts.length ? 'M ' + move(parts[0][0]).join(' ') : '', last = '';
      for (const q of parts) { const c = 'LQC'[q.length - 2]; out += (c === last ? ' ' : ` ${c} `) + q.slice(1).map(v => move(v).join(' ')).join(' '); last = c; }
      return out + (closed && parts.length ? ' Z' : '');
    }).join(' ');
    return `<path d="${d}"${without(attrs, GEOMETRY)}/>`;
  });
}

// ── Estilo da linha ─────────────────────────────────────────────────────────

const isLine = attrs => / fill="none"/.test(attrs);
/** Todo elemento com traço: fn(nome, atributos, conteúdo do texto) → SVG no lugar dele. */
const eachStroked = (svg, fn) => svg.replace(/<text([^>]*)>([^<]*)<\/text>|<(path|circle|ellipse|line|rect|polyline|polygon)([^>]*?)\/?>/g,
  (tag, ta, content, name, attrs) => (/ stroke-width="/.test(ta ?? attrs) ? fn(ta === undefined ? name : 'text', ta ?? attrs, content, tag) : tag));

/**
 * Tracejado e pontilhado: atributos que todo programa de vetor lê. Em miniatura o ponto é um quadradinho:
 * com o traço abaixo de 1 px na tela, o WebKit não desenha a ponta redonda, e o ponto sumiria (FIX-011).
 */
function dash(svg, line, sw, tiny) {
  return eachStroked(svg, (name, attrs, content, tag) => {
    const w = Math.max(num(attrs, 'stroke-width'), sw * 0.45); // acento fino: o tracinho não some
    const [on, off] = line === 'dashed' ? [w * 5, w * 3.2] : tiny ? [w, w * 1.4] : [0.01, w * 2.4]; // 0.01: há programa que descarta traço de comprimento zero
    const list = name === 'text' ? null : shapes(name, tag);
    if (list && longest(list) < (on + off) * 2.5) return tag; // curto demais para mostrar o padrão: fica inteiro
    const caps = line === 'dotted' && !tiny ? ' stroke-linecap="round"' : '';
    const own = caps ? without(attrs, 'stroke-linecap') : attrs, extra = ` stroke-dasharray="${f(on)} ${f(off)}"${caps}`;
    return name === 'text' ? `<text${own}${extra}>${content}</text>` : `<${name}${own}${extra}/>`;
  });
}

/** Classe do miolo do duplo. É a cor do fundo: quem troca o fundo sem redesenhar repinta estes. */
export const GAP = 'gap';
/**
 * Duplo: a linha engrossada e, por cima dela, o miolo na cor do fundo, sem preenchimento. Elemento a
 * elemento, para a linha de cima cruzar por cima da de baixo. Acento preenchido fica simples, a não ser que
 * o desenho só tenha acentos.
 */
function double(svg, bg) {
  // Conta miúda duplicada vira borrão: só entra se o desenho não tiver nada maior.
  const size = (name, attrs, tag) => (name === 'text' ? Infinity : longest(shapes(name, tag) || []) / num(attrs, 'stroke-width'));
  let line = 0, all = 0;
  eachStroked(svg, (name, attrs, _, tag) => { const v = size(name, attrs, tag); all = Math.max(all, v); if (isLine(attrs)) line = Math.max(line, v); return tag; });
  const any = line > 9, least = (any ? line : all) > 16 ? 16 : 9;
  return eachStroked(svg, (name, attrs, content, tag) => {
    if ((any && !isLine(attrs)) || / opacity="/.test(attrs) || size(name, attrs, tag) <= least) return tag;
    const w = num(attrs, 'stroke-width'), end = content === undefined ? '/>' : `>${content}</text>`;
    const width = v => ` stroke-width="${f(v)}"`;
    return `<${name}${without(attrs, 'stroke-width')}${width(w * 2.7)}${end}`
      + `<${name}${without(attrs, 'stroke-width|stroke|fill|fill-opacity')} fill="none" stroke="${bg}"${width(w * 1.2)} class="${GAP}"${end}`;
  });
}

/**
 * Aplica o tremido e o estilo de linha a um desenho pronto. Sem nenhum dos dois, devolve o mesmo texto.
 * @param {string} svg - elementos SVG, saída de um gerador
 * @param {object} o
 * @param {string} o.line - um de LINES
 * @param {number} o.wob - intensidade do tremido, 0 a 1
 * @param {number} o.sw - espessura com que o desenho foi feito
 * @param {string} o.bg - cor do fundo (miolo do duplo)
 * @param {number} o.seed - seed do desenho: o mesmo desenho treme sempre igual
 * @param {number} o.w - largura do canvas
 * @param {number} o.h - altura do canvas
 * @param {boolean} [o.tiny] - é uma miniatura
 * @returns {string}
 */
export function strokeArt(svg, { line, wob, sw, bg, seed, w, h, tiny = false }) {
  const art = wob > 0 ? wobble(svg, wob, seed, w, h) : svg;
  return line === 'double' ? double(art, bg) : line === 'solid' ? art : dash(art, line, sw, tiny);
}
