// Gerado a partir de vectorforge.html v0.2.0 (F3 esbuild) — corpo das funções preservado 1:1.




import { TAU, f, pt, escapeXml, polyPath, starPath, pickOne, steppedDiamondPath, spiralPath, shellFanPaths, contourRadius, contourPath, polygramPath } from '../core/utils.js';
import { state, palette, canvasBg } from '../core/state.js';


/**
 * Divisor horizontal: linha, motivo central e pontas, no repertório do estilo.
 * @param {number} x - margem esquerda
 * @param {number} cy - altura da linha
 * @param {number} w - largura disponível
 * @param {string} style - artdeco | baroque | geo | victorian | outro (linha simples)
 * @returns {string} elementos SVG
 */
export function genDivider(x, cy, w, comp, sym, rnd, SO, FG, sw, style) {
  const parts = [];
  // F5 lote B1 (DEC-027): no Art Deco e no Geométrico a linha-base deixou de ser comum — o seed escolhe
  // o ESQUELETO do divisor (comprimento, quantas linhas, escalonado, partido, corrente). Nos outros
  // estilos ela continua a mesma, desenhada primeiro, como sempre (o regress confere).
  // Lote B2 (DEC-028): o Barroco e o Vitoriano entram no esqueleto; só o ramo genérico mantém a linha fixa.
  const skel = style === 'artdeco' || style === 'geo' || style === 'geometric' || style === 'baroque' || style === 'victorian';
  if (!skel) parts.push(`<line x1="${x + 16}" y1="${f(cy)}" x2="${w - 16}" y2="${f(cy)}" ${SO}/>`);
  const cx = w / 2;
  /** Esqueleto do divisor: devolve a meia-largura útil (onde cabem as peças laterais) e o fator de escala do miolo. */
  const skeleton = (layouts) => {
    const layout = pickOne(layouts, rnd);
    const k = pickOne([0.8, 1, 1.5], rnd);
    const full = (w - 32 - x) / 2;
    const ln = (x1, x2, yy) => parts.push(`<line x1="${f(x1)}" y1="${f(yy)}" x2="${f(x2)}" y2="${f(yy)}" ${SO}/>`);
    let half = full;
    if (layout === 'full') ln(cx - full, cx + full, cy);
    else if (layout === 'short') { half = full * 0.5; ln(cx - half, cx + half, cy); }
    else if (layout === 'stack') { for (const dy of [-34, 0, 34]) ln(cx - full * (dy ? 0.8 : 1), cx + full * (dy ? 0.8 : 1), cy + dy); }
    else if (layout === 'tiered') { half = full * 0.9; ln(cx - half, cx + half, cy); for (const s of [-1, 1]) { ln(cx - full * 0.6, cx + full * 0.6, cy + s * 26); ln(cx - full * 0.3, cx + full * 0.3, cy + s * 52); } }
    else if (layout === 'split') { half = full * 0.8; for (const s of [-1, 1]) ln(cx + s * full * 0.32, cx + s * half, cy); }
    else if (layout === 'chain') half = full * 0.92; // sem linha: as peças laterais seguem até a ponta
    else if (layout === 'bowed') { half = full * 0.85; parts.push(`<path d="M ${f(cx - half)} ${f(cy - 18)} Q ${f(cx)} ${f(cy + 46)} ${f(cx + half)} ${f(cy - 18)}" ${SO}/>`); } // curva que desce no meio (festão)
    else if (layout === 'zigzag') { const n = 24, a = 7; parts.push(`<polyline points="${Array.from({ length: n + 1 }, (_, i) => `${f(cx - full + i * 2 * full / n)},${f(cy + (i % 2 ? a : -a))}`).join(' ')}" ${SO}/>`); }
    return { layout, half, k };
  };

  if (style === 'artdeco') {
    // F5 lote 2 (DEC-018): o seed escolhe o miolo (losango · leque · zigurate), as peças
    // laterais (retângulos · chevrons · barras que afinam) e se há filetes extras.
    // Lote B1 (DEC-027): por baixo, o esqueleto (comprimento · três linhas · escalonado · partido) e a escala do miolo.
    const { half, k } = skeleton(['full', 'short', 'stack', 'tiered', 'split']);
    const centerKind = pickOne(['diamond', 'fan', 'ziggurat'], rnd);
    const sideKind = pickOne(['rects', 'chevrons', 'bars'], rnd);
    if (rnd() < 0.5) for (const dy of [-4, 4]) parts.push(`<line x1="${f(cx - half + 24)}" y1="${f(cy + dy)}" x2="${f(cx + half - 24)}" y2="${f(cy + dy)}" ${SO}/>`);
    comp = comp * k; // o miolo e as peças crescem com a escala sorteada
    if (centerKind === 'fan') {
      // leque espelhado: meia-lua para cima e para baixo, com raios
      const R = 14 + comp * 12, k = 5 + Math.round(comp * 6);
      for (const up of [true, false]) {
        parts.push(`<path d="M ${f(cx - R)} ${f(cy)} A ${f(R)} ${f(R)} 0 0 ${up ? 1 : 0} ${f(cx + R)} ${f(cy)} Z" ${SO}/>`);
        for (let j = 1; j < k; j++) {
          const [ex, ey] = pt(cx, cy, R * 0.92, (up ? Math.PI : 0) + j * Math.PI / k);
          parts.push(`<line x1="${f(cx)}" y1="${f(cy)}" x2="${f(ex)}" y2="${f(ey)}" ${SO}/>`);
        }
      }
      parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(3 + comp * 2)}" ${FG}/>`);
    } else if (centerKind === 'ziggurat') {
      parts.push(`<path d="${steppedDiamondPath(cx, cy, 2 + Math.round(comp * 2), 10 + comp * 8, 12 + comp * 10)}" ${FG}/>`);
    } else {
      parts.push(`<path d="M ${cx} ${f(cy - 12 - comp * 10)} L ${f(cx + 8 + comp * 6)} ${f(cy)} L ${cx} ${f(cy + 12 + comp * 10)} L ${f(cx - 8 - comp * 6)} ${f(cy)} Z" ${FG}/>`);
    }
    const ns = Math.max(1, Math.min(2 + Math.round(comp * 3), Math.floor((half - 30) / 18)));
    for (let i = 1; i <= ns; i++) {
      const off = 20 + i * 18;
      for (const dir of [-1, 1]) {
        const px = cx + dir * off;
        if (sideKind === 'chevrons') parts.push(`<polyline points="${f(px - dir * 4)},${f(cy - 6 - comp * 4)} ${f(px + dir * 4)},${f(cy)} ${f(px - dir * 4)},${f(cy + 6 + comp * 4)}" ${SO}/>`);
        else if (sideKind === 'bars') { const hh = (10 + comp * 6) * (1 - (i - 1) / (ns + 1)); parts.push(`<line x1="${f(px)}" y1="${f(cy - hh)}" x2="${f(px)}" y2="${f(cy + hh)}" ${SO}/>`); }
        else parts.push(`<rect x="${f(px - 5)}" y="${f(cy - 8 - comp * 4)}" width="10" height="${f(16 + comp * 8)}" ${SO}/>`);
      }
    }
  } else if (style === 'baroque') {
    // F5 lote 3 (DEC-019): o seed escolhe o miolo (oval dupla · concha · roseta), o remate das
    // pontas (voluta em C · espiral · folha) e se há contas ao longo da linha
    // Lote B2 (DEC-028): por baixo, o esqueleto (inteiro · curto · três linhas · partido · em curva) e a escala do miolo.
    const { half, k } = skeleton(['full', 'short', 'stack', 'split', 'bowed']);
    const centerKind = pickOne(['oval', 'shell', 'rosette'], rnd);
    const endKind = pickOne(['scroll', 'volute', 'leaf'], rnd);
    const beads = rnd() < 0.5;
    comp = comp * k;
    const ow = 40 + comp * 25, oh = 16 + comp * 8;
    if (centerKind === 'shell') {
      for (const a of [-Math.PI / 2, Math.PI / 2]) { const [o, r] = shellFanPaths(cx, cy, oh * 1.3, a, 7); parts.push(`<path d="${o}" ${SO}/>`, `<path d="${r}" ${SO}/>`); }
      parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(3 + comp * 2)}" ${FG}/>`);
    } else if (centerKind === 'rosette') {
      for (let k = 0; k < 8; k++) { const [px, py] = pt(cx, cy, oh * 0.9, k * TAU / 8); parts.push(`<circle cx="${f(px)}" cy="${f(py)}" r="${f(oh * 0.4)}" ${SO}/>`); }
      parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(oh * 0.45)}" ${FG}/>`);
    } else {
      parts.push(`<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(ow)}" ry="${f(oh)}" ${SO}/>`);
      parts.push(`<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(ow * 0.8)}" ry="${f(oh * 0.65)}" ${SO}/>`);
    }
    for (const dir of [-1, 1]) {
      const bx = cx + dir * ow;
      if (endKind === 'volute') parts.push(`<path d="${spiralPath(bx + dir * (10 + comp * 4), cy, 10 + comp * 4, 1.5, dir, dir > 0 ? Math.PI : 0)}" ${SO}/>`);
      else if (endKind === 'leaf') parts.push(`<path d="M ${f(bx)} ${f(cy)} Q ${f(bx + dir * 14)} ${f(cy - 10)} ${f(bx + dir * 30)} ${f(cy)} Q ${f(bx + dir * 14)} ${f(cy + 10)} ${f(bx)} ${f(cy)} Z" ${FG}/>`);
      else parts.push(`<path d="M ${f(bx)} ${f(cy)} C ${f(bx + dir * 16)} ${f(cy - oh * 1.1)} ${f(bx + dir * 28)} ${f(cy - oh * 0.3)} ${f(bx + dir * 28)} ${f(cy + oh * 0.3)} C ${f(bx + dir * 28)} ${f(cy + oh * 1.1)} ${f(bx + dir * 16)} ${f(cy + oh * 0.8)} ${f(bx + dir * 6)} ${f(cy + oh * 0.3)}" ${SO}/>`);
      if (beads) for (let px = bx + dir * 42; dir > 0 ? px < cx + half - 4 : px > cx - half + 4; px += dir * 12) parts.push(`<circle cx="${f(px)}" cy="${f(cy)}" r="1.8" ${FG}/>`);
    }
  } else if (style === 'geo' || style === 'geometric') {
    // F5 lote 2 (DEC-018): o seed escolhe o miolo (estrela · polígonos encaixados · anéis ·
    // losango) e as peças laterais (círculos · polígonos · losangos · traços que encurtam)
    // Lote B1 (DEC-027): por baixo, o esqueleto (comprimento · três linhas · escalonado · partido ·
    // corrente sem linha · ziguezague) e a escala do miolo; na corrente, as peças vão até a ponta.
    const { layout, half, k } = skeleton(['full', 'short', 'stack', 'tiered', 'split', 'chain', 'zigzag']);
    const centerKind = pickOne(['star', 'nested', 'rings', 'rhombus'], rnd);
    const sideKind = pickOne(['circles', 'polys', 'diamonds', 'ticks'], rnd);
    const n2 = Math.round(4 + sym * 6);
    const R = (16 + comp * 12) * k;
    if (centerKind === 'nested') {
      parts.push(`<path d="${polyPath(cx, cy, R, n2)}" ${SO}/>`);
      parts.push(`<path d="${polyPath(cx, cy, R * 0.6, n2, -Math.PI / 2 + Math.PI / n2)}" ${SO}/>`);
    } else if (centerKind === 'rings') {
      parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R)}" ${SO}/>`);
      parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 0.65)}" ${SO}/>`);
    } else if (centerKind === 'rhombus') {
      parts.push(`<path d="M ${f(cx)} ${f(cy - R)} L ${f(cx + R * 0.6)} ${f(cy)} L ${f(cx)} ${f(cy + R)} L ${f(cx - R * 0.6)} ${f(cy)} Z" ${SO}/>`);
    } else {
      parts.push(`<path d="${starPath(cx, cy, R, 7 + comp * 5, n2)}" ${SO}/>`);
    }
    parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(4 + comp * 3)}" ${FG}/>`);
    const ns = layout === 'chain' ? Math.floor((half - 28) / 14) : Math.max(1, Math.min(2 + Math.round(comp * 3), Math.floor((half - 28) / 14)));
    for (let i = 1; i <= ns; i++) {
      const off = 28 + i * 14;
      for (const dir of [-1, 1]) {
        const px = cx + dir * off, r = 3 + comp * 2;
        if (sideKind === 'polys') parts.push(`<path d="${polyPath(px, cy, r * 1.2, Math.max(3, Math.round(n2 / 2)))}" ${SO}/>`);
        else if (sideKind === 'diamonds') parts.push(`<path d="M ${f(px)} ${f(cy - r)} L ${f(px + r)} ${f(cy)} L ${f(px)} ${f(cy + r)} L ${f(px - r)} ${f(cy)} Z" ${FG}/>`);
        else if (sideKind === 'ticks') { const hh = r * 2 * (1 - (i - 1) / (ns + 1)); parts.push(`<line x1="${f(px)}" y1="${f(cy - hh)}" x2="${f(px)}" y2="${f(cy + hh)}" ${SO}/>`); }
        else parts.push(`<circle cx="${f(px)}" cy="${f(cy)}" r="${f(r)}" ${SO}/>`);
      }
    }
  } else if (style === 'victorian') {
    // F5 lote 3 (DEC-019): o seed escolhe o miolo (estrela · flor de três pétalas espelhada ·
    // quadrifólio) e as peças laterais (losangos · contas que diminuem · espirais)
    // Lote B2 (DEC-028): por baixo, o esqueleto (inteiro · curto · três linhas · escalonado · partido · em curva) e a escala do miolo.
    const { half, k } = skeleton(['short', 'full', 'tiered', 'stack', 'bowed', 'split']);
    const centerKind = pickOne(['star', 'fleur', 'quatrefoil'], rnd);
    const sideKind = pickOne(['diamonds', 'dots', 'curls'], rnd);
    comp = comp * k;
    const R = 14 + comp * 10;
    if (centerKind === 'fleur') {
      for (const s of [-1, 1]) {
        parts.push(`<path d="M ${f(cx)} ${f(cy)} Q ${f(cx + R * 0.45)} ${f(cy + s * R * 0.5)} ${f(cx)} ${f(cy + s * R * 1.1)} Q ${f(cx - R * 0.45)} ${f(cy + s * R * 0.5)} ${f(cx)} ${f(cy)} Z" ${FG}/>`);
        parts.push(`<path d="M ${f(cx)} ${f(cy)} Q ${f(cx + R * 0.9)} ${f(cy + s * R * 0.1)} ${f(cx + R * 0.8)} ${f(cy + s * R * 0.7)} M ${f(cx)} ${f(cy)} Q ${f(cx - R * 0.9)} ${f(cy + s * R * 0.1)} ${f(cx - R * 0.8)} ${f(cy + s * R * 0.7)}" ${SO}/>`);
      }
    } else if (centerKind === 'quatrefoil') {
      for (let k = 0; k < 4; k++) { const [px, py] = pt(cx, cy, R * 0.45, k * TAU / 4 + Math.PI / 4); parts.push(`<circle cx="${f(px)}" cy="${f(py)}" r="${f(R * 0.45)}" ${SO}/>`); }
      parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 0.2)}" ${FG}/>`);
    } else {
      parts.push(`<path d="${starPath(cx, cy, 14 + comp * 10, 6 + comp * 4, 8)}" ${SO}/>`);
    }
    const ns2 = Math.max(1, Math.min(2 + Math.round(comp * 3), Math.floor((half - 22) / 14)));
    for (let i = 1; i <= ns2; i++) {
      const off2 = 22 + i * 14;
      for (const dir of [-1, 1]) {
        const px = cx + dir * off2;
        if (sideKind === 'dots') parts.push(`<circle cx="${f(px)}" cy="${f(cy)}" r="${f(Math.max(1.2, 3.2 - i * 0.4))}" ${FG}/>`);
        else if (sideKind === 'curls') parts.push(`<path d="${spiralPath(px, cy, 5, 1.25, dir, dir > 0 ? Math.PI : 0)}" ${SO}/>`);
        else parts.push(`<path d="M ${f(px)} ${f(cy - 5)} L ${f(px + dir * 4)} ${f(cy)} L ${f(px)} ${f(cy + 5)} L ${f(px - dir * 4)} ${f(cy)} Z" ${FG}/>`);
      }
    }
  } else {
    parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(5 + comp * 4)}" ${FG}/>`);
    for (const dir of [-1, 1]) {
      parts.push(`<circle cx="${f(cx + dir * 20)}" cy="${f(cy)}" r="3" ${SO}/>`);
      parts.push(`<circle cx="${f(cx + dir * 35)}" cy="${f(cy)}" r="2" ${SO}/>`);
    }
  }
  return parts.join('\n');
}

/**
 * Padrão em malha que cobre a caixa (x, y, w, h), no repertório do estilo.
 * @param {string} style - artdeco | geo | girih | islamic
 * @returns {string} elementos SVG
 */
export function genPattern(x, y, w, h, comp, sym, rnd, SO, FG, sw, style) {
  const parts = [];
  let cell = 40 + Math.round((1 - comp) * 35);
  // F5 lote 2 (DEC-018): Art Deco e Geométrico sorteiam o motivo e a malha; girih e islamic
  // seguem fixos (não consomem o seed). O motivo original de cada um é uma das opções.
  const motif = style === 'artdeco' ? pickOne(['polygon', 'scallop', 'fan', 'chevron'], rnd)
    : style === 'geo' ? pickOne(['polygon', 'star', 'truchet', 'rosette'], rnd)
    // F5 lote 4 (DEC-021): girih e islamic ganham motivos próprios (o hexágono original fica entre eles);
    // as listas do girih vêm em outra ordem para o mesmo seed não dar o mesmo desenho nos dois tipos
    : style === 'girih' ? pickOne(['hexagram', 'polygon', 'sixstar'], rnd)
    : style === 'islamic' ? pickOne(['polygon', 'khatam', 'octagon'], rnd) : 'polygon';
  let grid = style === 'artdeco' ? pickOne(['square', 'brick'], rnd)
    : style === 'geo' ? pickOne(['tri', 'square'], rnd) : (style === 'girih' ? 'brick' : 'square');
  if (motif === 'truchet') grid = 'square'; // o Truchet só fecha os arcos em malha quadrada
  const n = style === 'girih' || style === 'islamic' ? 6 : Math.round(3 + sym * 4);
  // Esqueleto semeado (DEC-020; girih e islamic desde o lote 4, DEC-021): o seed escolhe também a
  // ESCALA da célula e o CAMPO que o padrão ocupa — página inteira · medalhão · losango · faixa ·
  // moldura · arco; fora da página inteira, o campo ganha um contorno. O Geométrico entrou no lote B1
  // (DEC-027), com a lista em outra ordem para o mesmo seed não repetir o campo do Art Deco.
  const skeleton = style === 'artdeco' || style === 'girih' || style === 'islamic' || style === 'geo';
  const field = !skeleton ? 'full' : pickOne(style === 'girih' ? ['circle', 'full', 'band', 'arch', 'diamond', 'frame']
    : style === 'geo' ? ['diamond', 'circle', 'full', 'frame', 'arch', 'band'] : ['full', 'circle', 'diamond', 'band', 'frame', 'arch'], rnd);
  if (skeleton) cell = Math.round(cell * pickOne([0.8, 1, 1.35], rnd));
  const mx = w / 2, my = h / 2, Rf = Math.min(w, h) * 0.42, pad = cell * 0.55;
  const archFn = contourRadius('arch', Rf, { base: 0.85 });
  /** O centro da célula (px, py) está dentro do campo? */
  const inField = (px, py) => {
    const dx = px - mx, dy = py - my;
    if (field === 'circle') return Math.hypot(dx, dy) <= Rf;
    if (field === 'diamond') return Math.abs(dx) / Rf + Math.abs(dy) / (Rf * 1.15) <= 1;
    if (field === 'band') return Math.abs(dy) <= h * 0.2;
    if (field === 'frame') return Math.min(px, w - px, py, h - py) <= Math.min(w, h) * 0.2;
    if (field === 'arch') return Math.hypot(dx, dy) <= archFn(Math.atan2(dy, dx));
    return true;
  };
  for (let row = -1; row <= Math.ceil(h / cell) + 1; row++) {
    for (let col = -1; col <= Math.ceil(w / cell) + 1; col++) {
      const offset = grid !== 'square' ? (row % 2 === 0 ? 0 : cell / 2) : 0;
      const cx = col * cell + cell / 2 + offset;
      const cy = row * (grid === 'tri' ? cell * 0.866 : cell) + cell / 2;
      if (cx < -cell || cx > w + cell || cy < -cell || cy > h + cell) continue;
      if (!inField(cx, cy)) continue;
      const c2 = cell / 2;
      if (motif === 'scallop') {
        // escama: arco grande vazado com meia-lua cheia dentro
        parts.push(`<path d="M ${f(cx - c2)} ${f(cy)} A ${f(c2)} ${f(c2)} 0 0 1 ${f(cx + c2)} ${f(cy)}" ${SO}/>`);
        parts.push(`<path d="M ${f(cx - c2 / 2)} ${f(cy)} A ${f(c2 / 2)} ${f(c2 / 2)} 0 0 1 ${f(cx + c2 / 2)} ${f(cy)} Z" ${FG}/>`);
      } else if (motif === 'fan') {
        const R = cell * 0.45;
        parts.push(`<path d="M ${f(cx - R)} ${f(cy)} A ${f(R)} ${f(R)} 0 0 1 ${f(cx + R)} ${f(cy)} Z" ${SO}/>`);
        // raios num só path (M…L por raio): um elemento por célula em vez de n, o padrão cobre o canvas inteiro
        let d = '';
        for (let j = 1; j <= n; j++) {
          const [ex, ey] = pt(cx, cy, R, Math.PI + j * Math.PI / (n + 1));
          d += `M ${f(cx)} ${f(cy)} L ${f(ex)} ${f(ey)} `;
        }
        parts.push(`<path d="${d.trim()}" ${SO}/>`);
      } else if (motif === 'chevron') {
        for (const dy of [-cell * 0.15, cell * 0.15]) parts.push(`<polyline points="${f(cx - c2)},${f(cy + dy - cell * 0.15)} ${f(cx)},${f(cy + dy + cell * 0.15)} ${f(cx + c2)},${f(cy + dy - cell * 0.15)}" ${SO}/>`);
      } else if (motif === 'star') {
        parts.push(`<path d="${starPath(cx, cy, cell * 0.47, cell * 0.2, n)}" ${SO}/>`);
        parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(cell * 0.08)}" ${FG}/>`);
      } else if (motif === 'truchet') {
        // ladrilho de Truchet: dois quartos de círculo em cantos opostos; o seed gira cada ladrilho
        const x0 = cx - c2, y0 = cy - c2, x1 = cx + c2, y1 = cy + c2;
        if (rnd() < 0.5) {
          parts.push(`<path d="M ${f(x0 + c2)} ${f(y0)} A ${f(c2)} ${f(c2)} 0 0 1 ${f(x0)} ${f(y0 + c2)}" ${SO}/>`);
          parts.push(`<path d="M ${f(x1 - c2)} ${f(y1)} A ${f(c2)} ${f(c2)} 0 0 1 ${f(x1)} ${f(y1 - c2)}" ${SO}/>`);
        } else {
          parts.push(`<path d="M ${f(x1 - c2)} ${f(y0)} A ${f(c2)} ${f(c2)} 0 0 0 ${f(x1)} ${f(y0 + c2)}" ${SO}/>`);
          parts.push(`<path d="M ${f(x0 + c2)} ${f(y1)} A ${f(c2)} ${f(c2)} 0 0 0 ${f(x0)} ${f(y1 - c2)}" ${SO}/>`);
        }
      } else if (motif === 'hexagram') {
        parts.push(`<path d="${polygramPath(cx, cy, cell * 0.5, 6, 2)}" ${SO}/>`);
        parts.push(`<path d="${polyPath(cx, cy, cell * 0.2, 6)}" ${FG}/>`);
      } else if (motif === 'sixstar') {
        parts.push(`<path d="${starPath(cx, cy, cell * 0.5, cell * 0.29, 6)}" ${SO}/>`);
        parts.push(`<path d="${polyPath(cx, cy, cell * 0.25, 6, Math.PI / 6 - Math.PI / 2)}" ${SO}/>`);
      } else if (motif === 'khatam') {
        // khatam: estrela de 8 pontas de dois quadrados; em malha quadrada, os vãos viram cruzes
        parts.push(`<path d="${polygramPath(cx, cy, cell * 0.5, 8, 2)}" ${SO}/>`);
        parts.push(`<path d="${polyPath(cx, cy, cell * 0.16, 8, Math.PI / 8)}" ${FG}/>`);
      } else if (motif === 'octagon') {
        // octógonos que se tocam pelos lados; o quadrado no vão completa a malha 4.8.8
        parts.push(`<path d="${polyPath(cx, cy, cell * 0.54, 8, Math.PI / 8)}" ${SO}/>`);
        parts.push(`<path d="${polyPath(cx + cell / 2, cy + cell / 2, cell * 0.15, 4, 0)}" ${FG}/>`);
      } else if (motif === 'rosette') {
        parts.push(`<path d="${polyPath(cx, cy, cell * 0.47, n)}" ${SO}/>`);
        parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(cell * 0.47 * Math.cos(Math.PI / n))}" ${SO}/>`);
        parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(cell * 0.1)}" ${FG}/>`);
      } else {
        parts.push(`<path d="${polyPath(cx, cy, cell * 0.47, n)}" ${SO}/>`);
        parts.push(`<path d="${polyPath(cx, cy, cell * 0.22, n, Math.PI / n)}" ${FG}/>`);
      }
    }
  }
  // contorno do campo, um pouco por fora das células da borda
  if (field === 'circle') parts.push(`<circle cx="${f(mx)}" cy="${f(my)}" r="${f(Rf + pad)}" ${SO}/>`);
  else if (field === 'diamond') parts.push(`<path d="M ${f(mx)} ${f(my - Rf * 1.15 - pad)} L ${f(mx + Rf + pad)} ${f(my)} L ${f(mx)} ${f(my + Rf * 1.15 + pad)} L ${f(mx - Rf - pad)} ${f(my)} Z" ${SO}/>`);
  else if (field === 'band') for (const s of [-1, 1]) parts.push(`<line x1="0" y1="${f(my + s * (h * 0.2 + pad))}" x2="${w}" y2="${f(my + s * (h * 0.2 + pad))}" ${SO}/>`);
  else if (field === 'frame') { const d = Math.min(w, h) * 0.2 + pad; parts.push(`<rect x="${f(d)}" y="${f(d)}" width="${f(w - 2 * d)}" height="${f(h - 2 * d)}" ${SO}/>`); }
  else if (field === 'arch') parts.push(`<path d="${contourPath(mx, my, a => archFn(a) + pad)}" ${SO}/>`);
  return parts.join('\n');
}

const PX = 64; // lado da grade do pixel art

/**
 * Cor de cada pixel do `state` atual, linha a linha; null = fundo. Só complexidade, simetria e paleta
 * agem aqui: estilo, tipo, traço, preenchimento e seed não entram (ver core/inert.js).
 * @returns {(string|null)[][]}
 */
function pixelRows() {
  const pal = palette(), c = PX / 2, r = PX * 0.45 * state.comp, n = Math.round(4 + state.sym * 8);
  return Array.from({ length: PX }, (_, y) => Array.from({ length: PX }, (_, x) => {
    const dx = x - c, dy = y - c;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const sector = Math.floor((Math.atan2(dy, dx) + Math.PI) / (TAU / n));
    const fib = (dist * 0.4 + sector * 2.7) % 1;
    return dist < r && (fib < state.comp * 0.6 || dist < r * 0.1) ? (fib < 0.15 ? pal.fill : pal.stroke) : null;
  }));
}

/** Pinta o pixel art no canvas dado (o da tela, por padrão). */
export function genPixelArt(canvas = document.getElementById('px-canvas')) {
  canvas.width = PX; canvas.height = PX;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = canvasBg();
  ctx.fillRect(0, 0, PX, PX);
  pixelRows().forEach((row, y) => row.forEach((color, x) => {
    if (color) { ctx.fillStyle = color; ctx.fillRect(x, y, 1, 1); }
  }));
}

/**
 * O pixel art como SVG do tamanho do canvas: um path por cor, com os pixels vizinhos da mesma linha
 * juntos num retângulo só. As medidas já saem na escala final, porque há programa que ignora viewBox.
 * @returns {string} documento <svg>
 */
export function pixelSvg() {
  const { w, h } = state, kx = w / PX, ky = h / PX, paths = new Map();
  pixelRows().forEach((row, y) => {
    for (let x = 0; x < PX;) {
      const color = row[x], from = x;
      while (x < PX && row[x] === color) x++;
      if (color) paths.set(color, (paths.get(color) ?? '') + `M${f(from * kx)} ${f(y * ky)}H${f(x * kx)}V${f((y + 1) * ky)}H${f(from * kx)}Z`);
    }
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">
  <rect width="${w}" height="${h}" fill="${canvasBg()}"/>
${[...paths].map(([color, d]) => `  <path fill="${color}" d="${d}"/>`).join('\n')}
</svg>`;
}

/**
 * Largura estimada de um texto, em «em», folgada (medir de verdade exigiria o DOM). Largas: W, M, @ e
 * o que não é latino; depois maiúsculas e algarismos; minúsculas; e as finas (i, l, pontuação, espaço).
 */
function textWidthEm(chars) {
  return chars.reduce((sum, c) => sum
    + (/[WMwm@%]|[^\u0000-\u024f]/.test(c) ? 1.02 : /[A-ZÀ-Þ0-9&]/.test(c) ? 0.78 : /[iljtf.,;:!'| ]/.test(c) ? 0.42 : 0.62), 0);
}

/**
 * Texto → Forma: a palavra dentro de um anel duplo, com um raio por caractere. A letra encolhe até a
 * linha caber no anel de dentro. O texto entra escapado (FIX-005).
 */
export function genTextShape(cx, cy, sz, text, font, sw) {
  const stroke = palette().stroke, SO = `fill="none" stroke="${stroke}" stroke-width="${sw}"`;
  const chars = [...text], n = chars.length; // caracteres, não unidades UTF-16 (emoji vale 1)
  const rOut = sz * 0.98, rIn = sz * 0.84;
  const fsize = Math.min(sz * 0.95, 2 * rIn * 0.94 / Math.hypot(font === 'monospace' ? 0.62 * n : textWidthEm(chars), 0.75));
  const parts = [];
  parts.push(`<text x="${f(cx)}" y="${f(cy)}" text-anchor="middle" dominant-baseline="middle" font-family="${font}" font-size="${f(fsize)}" ${SO}>${escapeXml(text)}</text>`);
  // Decorative ring around text
  parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(rOut)}" ${SO}/>`);
  parts.push(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(rIn)}" ${SO}/>`);
  // Radial lines at characters
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const [x1, y1] = pt(cx, cy, rIn, a);
    const [x2, y2] = pt(cx, cy, rOut, a);
    parts.push(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" ${SO}/>`);
  }
  return parts.join('\n');
}
