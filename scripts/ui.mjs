// scripts/ui.mjs
// Instrumento da interface (DEC-029): abre o dist/vectorforge.html REAL em jsdom e confere o
// comportamento — ciclo de exploração, idioma, Texto → Forma, miniaturas, fundo, histórico e
// exportação. O regress e o seeds testam o src/ sem tela; este é o que vê o arquivo distribuído
// (foi a sonda de onde ele saiu que pegou o FIX-004). Rode depois do `npm run build`.
//
// Uso:
//   npm run ui                  → confere dist/vectorforge.html (sai 1 se algo falhar)
//   npm run ui -- <arquivo>     → confere outro HTML (prova de vida: uma versão antiga tem de falhar)
//
// O jsdom não calcula layout: aparência, corte na tela e contraste são roteiro do dono.

import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import esbuild from 'esbuild';
import { JSDOM, VirtualConsole } from 'jsdom';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = process.argv[2] ? path.resolve(process.argv[2]) : path.join(ROOT, 'dist', 'vectorforge.html');
const html = readFileSync(file, 'utf8');
const template = readFileSync(path.join(ROOT, 'src', 'index.html'), 'utf8');

// Stub mínimo de DOM: view.js e ui.js registram listeners ao serem importados.
const stub = { value: '', addEventListener() {}, style: {} };
globalThis.document = { addEventListener() {}, getElementById: () => stub, querySelector: () => stub, querySelectorAll: () => [] };

/** Importa módulos puros do src/ (ESM em .js) por um bundle temporário. */
async function loadSrc() {
  const tmp = mkdtempSync(path.join(tmpdir(), 'vf-ui-'));
  const out = path.join(tmp, 'src.mjs');
  try {
    await esbuild.build({
      stdin: { contents: "export { DICT } from './src/core/i18n.js';\nexport { state, TYPES_BY_STYLE, STYLES, PALETTES, FONTS, ART_REV, CUSTOM_PAL } from './src/core/state.js';\nexport { encode, decode } from './src/core/link.js';\nexport { INERT } from './src/core/inert.js';\nexport { repeatArt, REP_KINDS, WEIGHT_MAX } from './src/core/repeat.js';\nexport { strokeArt, LINES } from './src/core/stroke.js';\nexport { trace } from './src/core/silhouette.js';\nexport { COMPACT } from './src/core/compact.js';\nexport { randomPalette, contrast } from './src/core/harmony.js';\nexport { generateContent } from './src/core/generate.js';\nexport { occupancy, silhouetteIoU } from './src/core/silhouette.js';", resolveDir: ROOT, loader: 'js' },
      bundle: true, platform: 'node', format: 'esm', outfile: out, logLevel: 'warning',
    });
    return await import(pathToFileURL(out));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
const { DICT, state: srcState, TYPES_BY_STYLE, STYLES, PALETTES, FONTS, ART_REV, CUSTOM_PAL, encode, decode, INERT, repeatArt, REP_KINDS, WEIGHT_MAX, strokeArt, LINES, trace, COMPACT, randomPalette, contrast, generateContent, occupancy, silhouetteIoU } = await loadSrc();

const sleep = ms => new Promise(r => setTimeout(r, ms));
/** Espera fn() ficar verdadeira, até 2 s: máquina lenta demora, defeito não chega nunca. */
const until = async fn => { for (let i = 0; i < 100 && !fn(); i++) await sleep(20); return !!fn(); };
let total = 0, failed = 0;
// Promessa rejeitada sem tratamento dentro do app conta como falha, em vez de derrubar o instrumento.
process.on('unhandledRejection', e => ok(false, `promessa rejeitada sem tratamento — ${e?.message}`));
/** Uma conferência: imprime OK/XX e conta. */
const ok = (c, m) => { total++; if (!c) failed++; console.log((c ? 'OK  ' : 'XX  ') + m); };
/** O Surpreender pode deixar o «Repetir» e o traço ligados: cada bloco da janela principal começa com eles desligados. */
let beforeGroup = async () => {};
/** Bloco de conferências: exceção no meio reprova o bloco, sem esconder os seguintes. */
async function group(name, fn) {
  console.log('\n' + name);
  await beforeGroup();
  try { await fn(); } catch (e) { ok(false, `${name}: excecao — ${e.message}`); }
}

/** Abre o app numa janela nova; `lang` e `prefs` semeiam o que o navegador lembra. */
async function open(lang, prefs, { hash = '', favs = null, before = null } = {}) {
  const errors = [];
  const vc = new VirtualConsole(); // sem o ruído de «not implemented» do jsdom
  const dom = new JSDOM(html, {
    runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/' + hash, virtualConsole: vc,
    beforeParse(w) {
      if (lang) w.localStorage.setItem('vf-lang', lang);
      if (prefs) w.localStorage.setItem('vf-ui', prefs);
      if (favs) w.localStorage.setItem('vf-favs', favs);
      // O jsdom não tem PointerEvent: o mínimo que o app usa.
      w.PointerEvent ??= class extends w.MouseEvent { constructor(t, o = {}) { super(t, o); this.pointerId = o.pointerId ?? 1; this.pointerType = o.pointerType ?? 'mouse'; } };
      before?.(w);
      w.addEventListener('error', e => errors.push(String(e.error || e.message)));
    },
  });
  await sleep(500);
  const w = dom.window, d = w.document, $ = id => d.getElementById(id);
  return {
    w, d, $, errors,
    art: () => $('main-svg').innerHTML,
    key: (k, o = {}) => d.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, code: k === ' ' ? 'Space' : 'Key' + k.toUpperCase(), bubbles: true, ...o })),
    read: () => ({
      style: d.querySelector('.stile[aria-pressed="true"]')?.dataset.style, type: d.querySelector('#type-wrap [aria-pressed="true"]')?.dataset.type,
      comp: +$('s-comp').value, sym: +$('s-sym').value, sw: +$('s-sw').value, fill: +$('s-fill').value, seed: +$('s-seed').value,
      pal: [...d.querySelectorAll('.pal-swatch')].findIndex(e => e.getAttribute('aria-pressed') === 'true'),
      w: +$('cw').value, h: +$('ch').value,
    }),
    async text(v) { $('tv-ta').value = v; $('tv-ta').dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(360); },
    async size(v, h) { $('cw').value = v; $('ch').value = h; $('cw').dispatchEvent(new w.Event('change')); $('ch').dispatchEvent(new w.Event('change')); await sleep(40); },
  };
}
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ── Dicionário (não abre a tela) ────────────────────────────────────────────
await group('Dicionario', () => {
  const pt = Object.keys(DICT.pt), en = Object.keys(DICT.en);
  ok(eq([...pt].sort(), [...en].sort()), `PT e EN com as mesmas ${pt.length} chaves (so em PT: ${pt.filter(k => !en.includes(k))} · so em EN: ${en.filter(k => !pt.includes(k))})`);
  const vars = s => (s.match(/\{\w+\}/g) || []).sort().join();
  ok(pt.every(k => DICT.pt[k] && DICT.en[k] && vars(DICT.pt[k]) === vars(DICT.en[k])), 'nenhum texto vazio; mesmas {variaveis} nas duas linguas');
  const need = [...STYLES.map(s => 'style.' + s.id), ...new Set(Object.values(TYPES_BY_STYLE).flat().map(x => 'type.' + x)), ...PALETTES.map(p => 'pal.' + p.id), ...FONTS.map(f => 'font.' + f)];
  ok(need.every(k => k in DICT.pt), `todo estilo, tipo, paleta e fonte tem nome (${need.filter(k => !(k in DICT.pt))})`);
  const doc = new JSDOM(template).window.document;
  const used = [...doc.querySelectorAll('*')].flatMap(e => [e.dataset?.i18n, e.dataset?.i18nTip, e.dataset?.i18nPh]).filter(Boolean);
  ok(used.every(k => k in DICT.pt), `todas as ${used.length} chaves do HTML existem (${used.filter(k => !(k in DICT.pt))})`);
  // Chave que ninguém usa é texto morto: aparece escrita no src/, ou pertence a uma família montada por id.
  const srcText = [...readdirSync(path.join(ROOT, 'src', 'core')), '../main.js'].map(f => readFileSync(path.join(ROOT, 'src', 'core', f), 'utf8').replace(/export const DICT = \{[\s\S]*?\n\};/, '')).join('') + template;
  const dead = pt.filter(k => !/^(style|type|pal|font|bg|par|inert|rep|line)\./.test(k) && !srcText.includes(k));
  ok(dead.length === 0, `nenhuma chave sem uso (${dead})`);
  // Rótulo escrito direto no HTML: sobra só o que não se traduz (marca, siglas, proporções, símbolos).
  const loose = [...doc.body.querySelectorAll('*')].filter(e => !['SCRIPT', 'STYLE'].includes(e.tagName))
    .flatMap(e => [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim())).filter(s => /\p{L}{2,}/u.test(s) && !['VectorForge', 'PT', 'EN'].includes(s));
  ok(loose.length === 0, `nenhum rotulo escrito direto no HTML (${loose})`);
});

// ── Ciclo de exploração (DEC-015) ───────────────────────────────────────────
const a = await open();
const { w, d, $, key, read, art } = a;
await group('Ciclo de exploracao', async () => {
  ok(art().length > 500, 'desenha ao abrir');
  ok($('btn-undo').disabled, 'desfazer desabilitado no inicio');
  let prev = read(), rep = 0;
  for (let i = 0; i < 10; i++) { key(' '); await sleep(40); const c = read(); if (eq(c, prev)) rep++; prev = c; }
  ok(rep === 0, 'Espaco 10x: nenhum igual ao anterior');
  const before = read(); key('z', { ctrlKey: true }); await sleep(40);
  ok(!eq(read(), before), 'Ctrl+Z volta');
  key('z', { ctrlKey: true, shiftKey: true }); await sleep(40);
  ok(eq(read(), before), 'Ctrl+Shift+Z refaz tudo');
  for (const k of ['style', 'comp']) d.querySelector(`[data-lock="${k}"]`).click();
  const L = read(); let held = true;
  for (let i = 0; i < 8; i++) { key(' '); await sleep(30); const c = read(); if (c.style !== L.style || c.comp !== L.comp) held = false; }
  ok(held, 'cadeados de estilo e complexidade seguram em 8 sorteios');
  for (const k of ['type', 'pal', 'sym', 'rep', 'sw', 'line', 'wob', 'fill', 'seed']) d.querySelector(`[data-lock="${k}"]`).click();
  const A = read(); key(' '); await sleep(40);
  ok(eq(read(), A) && !$('toast').hidden && $('toast').textContent.includes(DICT.pt['lock.all']), 'tudo travado: nada muda e um aviso visivel aparece');
  key('r'); await sleep(40); ok(read().seed !== A.seed, 'R troca o seed mesmo travado');
  $('toast').querySelector('button').click();
  ok(!d.querySelector('[data-lock].on') && $('toast').hidden, 'o botao do aviso destrava tudo');
  const s1 = art(), sl = $('s-sw'); sl.value = sl.value > 18 ? 5 : 30; sl.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(220);
  ok(art() !== s1, 'arrastar um slider redesenha');
  const s2 = art(); d.querySelector('.stile[aria-pressed="false"]').click(); await sleep(60);
  ok(art() !== s2, 'clicar num estilo redesenha na hora');
  const v = $('vt2').dataset.tip.match(/(\d+)\D+(\d+)\D+(\d+)$/); $('vt2').click(); await sleep(60);
  const r = read(); ok(v && r.comp === +v[1] && r.sym === +v[2] && r.seed === +v[3], 'clicar numa miniatura adota os valores dela');
  const T = read(); $('tv-ta').dispatchEvent(new w.KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true })); await sleep(30);
  ok(eq(read(), T), 'Espaco dentro do campo de texto nao sorteia');
});

const slide = (id, v) => { $(id).value = v; $(id).dispatchEvent(new w.Event('input', { bubbles: true })); };
/** Desliga os modificadores: repetir, estilo do traço e tremido. */
const plainArt = () => { if (!$('s-wob')) return; if ($('s-wob').value !== '0') slide('s-wob', 0); if (d.querySelector('[data-line="solid"][aria-pressed="false"]')) w.selectLine('solid'); if (d.querySelector('[data-rep="none"][aria-pressed="false"]')) w.selectRep('none'); };
beforeGroup = async () => { plainArt(); await sleep(140); };

await group('Historico com canvas', async () => {
  await a.size(400, 400); w.setRatio(16, 9); await sleep(40);
  ok(read().w === 400 && read().h === 225, '16:9 aplica 400x225');
  w.undo(); await sleep(40);
  ok(read().h === 400 && $('main-svg').getAttribute('viewBox') === '0 0 400 400' && /400×400/.test($('meta').textContent), 'desfazer volta o canvas, o desenho e o tamanho escrito');
  w.redo(); await sleep(40); ok(read().h === 225, 'refazer reaplica o canvas');
  await a.size('', 99999); ok(read().w === 400 && read().h === 3000, 'tamanho vazio volta ao atual; acima do teto vira 3000');
  await a.size(400, 400);
  ok(d.querySelector('#ratio-row [aria-pressed="true"]')?.textContent === '1:1', 'a proporcao do canvas atual fica marcada');
  for (let i = 0; i < 70; i++) w.newSeed(); let n = 0; while (w.undo()) n++;
  ok(n === 59, `historico limitado a 60 estados (desfez ${n})`);
});

// ── Texto → Forma (FIX-005) ─────────────────────────────────────────────────
await group('Texto -> Forma', async () => {
  w.selectStyle('minimal'); w.selectType('glyph'); await a.text('AURA');
  const tx = d.querySelector('#main-svg text'), cs = [...d.querySelectorAll('#main-svg circle')];
  ok(tx?.textContent === 'AURA', 'a palavra entra no desenho');
  ok(cs.length === 2 && cs.every(c => c.getAttribute('fill') === 'none' && c.getAttribute('stroke')), 'os aneis sao so traco (nada cobre a palavra)');
  ok(d.querySelector('#vt1 text')?.textContent === 'AURA', 'a miniatura mostra a palavra');
  await a.text(`<b>&"'`);
  ok(d.querySelector('#main-svg text')?.textContent === `<b>&"'` && !d.querySelector('#main-svg b') && d.querySelectorAll('#main-svg circle').length === 2, 'caracteres < & " \' aparecem como texto, sem desmontar o desenho');
  await a.text('');
  ok(!d.querySelector('#main-svg text'), 'sem texto, volta o glifo');
});

// ── Miniaturas (FIX-007) ────────────────────────────────────────────────────
await group('Miniaturas', async () => {
  for (const [W, H] of [[400, 400], [400, 225]]) {
    const bad = []; await a.size(W, H);
    for (const [st, types] of Object.entries(TYPES_BY_STYLE)) for (const ty of types) {
      w.selectStyle(st); w.selectType(ty); await sleep(24);
      const body = e => e.innerHTML.replace(/<rect class="bg-rect"[^>]*>(<\/rect>)?/, '');
      const th = d.querySelector('#vt0 svg');
      if (th.getAttribute('viewBox') !== `0 0 ${W} ${H}` || silhouetteIoU(occupancy(body($('main-svg')), W, H), occupancy(body(th), W, H)) < 0.95) bad.push(`${st}/${ty}`);
    }
    ok(bad.length === 0, `a miniatura mostra o desenho inteiro nos 53 tipos em ${W}x${H} (falham: ${bad.length} ${bad.slice(0, 4)})`);
  }
  await a.size(400, 400);
});

// ── Fundo (DEC-029) ─────────────────────────────────────────────────────────
await group('Fundo', async () => {
  const bg = () => d.querySelector('#main-svg .bg-rect').getAttribute('fill');
  const bad = PALETTES.filter((p, i) => { w.selectPal(i); return bg() !== p.bg; }).map(p => p.id);
  ok(bad.length === 0, `o fundo segue a paleta nas 8 (falham: ${bad})`);
  w.selectPal(1); await sleep(40); const before = art();
  w.toggleBg(); ok(bg() === '#ffffff' && d.querySelector('#vt1 .bg-rect').getAttribute('fill') === '#ffffff', '1o clique: branco, no desenho e nas miniaturas');
  w.toggleBg(); ok(bg() === '#111111', '2o clique: preto');
  w.toggleBg(); ok(art() === before, '3o clique: volta a cor da paleta, sem redesenhar');
  w.selectPal(0); await sleep(40); // espera o redesenho, que escreve no status
});

// ── Exportação (FIX-006) ────────────────────────────────────────────────────
await group('Exportar', async () => {
  let got = ''; Object.defineProperty(w.navigator, 'clipboard', { configurable: true, value: { writeText: s => { got = s; return Promise.resolve(); } } });
  w.zoom(0.75); w.copySVG(); await sleep(10);
  ok(/^<\?xml[^>]*>\s*<svg[^>]* width="400"[^>]* height="400"/.test(got), 'o SVG sai no tamanho do canvas, qualquer que seja o zoom');
  ok($('tb-status').textContent === DICT.pt['st.copied'], 'o status confirma a copia');
  w.navigator.clipboard.writeText = () => Promise.reject(new Error('negado')); w.copySVG(); await sleep(10);
  ok($('tb-status').textContent === DICT.pt['st.copyFail'], 'copia negada pelo navegador: o status avisa');
  // Pixel art: o SVG são os pixels da tela, não o último desenho vetorial.
  const drawn = $('main-svg').innerHTML; w.navigator.clipboard.writeText = v => { got = v; return Promise.resolve(); };
  w.setRatio(16, 9); w.setMode('pixel'); await sleep(40); w.copySVG(); await sleep(10); const px = got;
  ok(/<svg[^>]* width="400" height="225"/.test(px) && (px.match(/<path /g) || []).length === 2 && px.includes(PALETTES[0].stroke) && px.includes(PALETTES[0].fill) && !px.includes(drawn.slice(120, 400)), 'pixel art: o SVG leva os pixels, um path por cor, no tamanho do canvas');
  const name = []; w.HTMLAnchorElement.prototype.click = function () { name.push(this.download); }; w.URL.createObjectURL ??= () => 'blob:x'; w.xSVG();
  ok(/^vectorforge-pixel-\d+\.svg$/.test(name[0]), `e o arquivo diz que e pixel art (${name[0]})`); delete w.HTMLAnchorElement.prototype.click;
  w.setMode('vector'); w.setRatio(1, 1); await sleep(40);
  ok(!/@import|fonts\.g|url\((?!"?data:|#)|<(?:script|link|img)[^>]+(?:src|href)=/.test(html) && (html.match(/@font-face/g) || []).length === 5, 'a pagina nao pede nada a internet: fontes embutidas');
});

// ── Idioma (DEC-029) ────────────────────────────────────────────────────────
await group('Idioma', async () => {
  ok(d.documentElement.lang === 'pt-BR' && d.querySelector('[data-style="baroque"]').textContent.trim() === 'Barroco', 'primeira visita: portugues');
  w.selectStyle('artdeco'); w.selectType('frame'); await sleep(40);
  const before = art(), node = $('main-svg'), st = read(), undo = $('btn-undo').disabled;
  d.querySelector('[data-lang="en"]').click();
  ok($('main-svg') === node && art() === before && eq(read(), st) && $('btn-undo').disabled === undo, 'trocar o idioma nao redesenha nem mexe nos ajustes');
  ok(d.documentElement.lang === 'en' && d.querySelector('[data-type="frame"]').textContent === 'frame' && $('tb-status').textContent === 'Done' && $('crumb').textContent === 'Art Deco / frame', 'EN na hora: tipos, barra do desenho e status');
  // Nenhum texto ou dica pode continuar em português (nem chave crua aparecer).
  const only = new Set(Object.keys(DICT.pt).filter(k => DICT.pt[k] !== DICT.en[k] && !k.startsWith('lang.')).map(k => DICT.pt[k]));
  const enVals = new Set(Object.values(DICT.en));
  const shown = [...d.body.querySelectorAll('*')].filter(e => e.tagName !== 'SCRIPT').flatMap(e => [e.dataset.tip, e.placeholder, e.getAttribute('aria-label'), e.getAttribute('aria-description'), e.children.length ? '' : e.textContent]).filter(Boolean);
  const left = shown.filter(s => (only.has(s) && !enVals.has(s)) || s in DICT.en);
  ok(left.length === 0, `nada sobra em portugues (${left.slice(0, 4)})`);
  ok(w.localStorage.getItem('vf-lang') === 'en', 'a escolha fica lembrada');
  const b = await open('en'); ok(b.d.documentElement.lang === 'en' && b.d.title === DICT.en['app.title'], 'a proxima visita abre no idioma lembrado');
  const c = await open('xx'); ok(c.d.documentElement.lang === 'pt-BR', 'idioma lembrado invalido: abre em portugues');
  a.errors.push(...b.errors, ...c.errors); b.w.close(); c.w.close();
  w.setLang('pt'); // os grupos seguintes leem a tela em portugues
});

// ── Layout de desktop (DEC-030) ─────────────────────────────────────────────
await group('Secoes', async () => {
  const sec = id => d.querySelector(`.sec[data-sec="${id}"]`), head = id => sec(id).querySelector('.sec-head');
  const sum = id => sec(id).querySelector('.sec-sum').textContent;
  ok(!$('sec-style').hidden && $('sec-canvas').hidden && head('canvas').getAttribute('aria-expanded') === 'false', 'abrem abertas as principais; canvas e texto, recolhidas');
  ok(sum('canvas') === '400 × 400 · 1:1' && sum('style') === '', 'a recolhida mostra o resumo; a aberta, nao');
  head('shape').click(); const S = read();
  ok($('sec-shape').hidden && sum('shape') === `${S.comp} · ${S.sym} · seed ${S.seed}`, 'recolher Forma mostra os valores');
  key('r'); await sleep(60); ok(sum('shape').endsWith('seed ' + read().seed), 'o resumo acompanha o desenho');
  const badge = sec('shape').querySelector('.sec-locks'); d.querySelector('[data-lock="comp"]').click(); d.querySelector('[data-lock="seed"]').click();
  ok(!badge.hidden && badge.textContent === '2', 'o cabecalho conta os cadeados da secao');
  d.querySelector('[data-lock="comp"]').click(); d.querySelector('[data-lock="seed"]').click(); ok(badge.hidden, 'sem cadeado, sem contagem');
  const saved = w.localStorage.getItem('vf-ui'); head('shape').click();
  const b = await open(null, saved); ok(b.$('sec-shape').hidden, 'a proxima visita lembra a secao recolhida');
  const c = await open(null, '{"open":[1],"png":"x'); ok(!c.$('sec-shape').hidden && c.art().length > 300, 'preferencia corrompida nao impede de abrir');
  a.errors.push(...b.errors, ...c.errors); b.w.close(); c.w.close();
});

await group('Seed digitavel', async () => {
  const type = async v => { $('s-seed').value = v; $('s-seed').dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(50); };
  await type('123'); const at = art(); ok(/seed 123 /.test($('meta').textContent), 'digitar 123 desenha o seed 123');
  const bad = []; for (const v of ['', '0', '1000', '-5', '4.5', 'abc']) { await type(v); if (read().seed !== 123 || art() !== at) bad.push(v); }
  ok(bad.length === 0, `valor invalido volta ao atual (falham: ${bad})`);
  $('s-seed').value = '7'; w.selectPal(2); await sleep(50); ok(/seed 123 /.test($('meta').textContent), 'numero digitado pela metade nao entra num redesenho');
  $('s-seed').value = '123'; w.selectPal(0); await sleep(50);
  await type('124'); w.undo(); await sleep(50); ok(read().seed === 123, 'o seed digitado entra no desfazer');
});

await group('Historico em miniaturas', async () => {
  const svgOf = e => decodeURIComponent(e.querySelector('img').src.replace('data:image/svg+xml,', ''));
  const row = $('hist-row'), cur = () => [...row.children].findIndex(e => e.getAttribute('aria-current') === 'true');
  for (let i = 0; i < 14; i++) { w.newSeed(); await sleep(5); }
  await sleep(210);
  ok(row.children.length === 12 && cur() === 11, `mostra as 12 ultimas, com a atual no fim (${row.children.length}, ${cur()})`);
  ok([...row.children].every(e => svgOf(e).length > 200) && svgOf(row.children[11]).includes($('main-svg').querySelector('circle, path, line, polygon, ellipse').tagName), 'todas desenhadas');
  const kept = row.children[8], seed = +kept.dataset.tip.match(/seed (\d+)/)[1]; kept.click(); await sleep(210);
  ok(read().seed === seed && cur() === 8 && row.children[8] === kept, 'clicar volta aquele estado sem refazer a miniatura');
  w.redo(); await sleep(210); ok(cur() === 9, 'refazer continua valendo depois do clique');
  for (let i = 0; i < 15; i++) w.undo(); await sleep(210);
  ok(row.children.length === 12 && cur() === 0, 'voltar alem das 12: a faixa acompanha');
  w.setRatio(16, 9); await sleep(210); const el = row.children[cur()];
  w.undo(); await sleep(210); ok(/viewBox="0 0 400 225"/.test(svgOf(el)) && read().h === 400, 'cada miniatura guarda o proprio canvas');
});

await group('Teclado', async () => {
  const btn = $('btn-grid'), press = async (el, k) => { const e = new w.KeyboardEvent('keydown', { key: k, code: k === ' ' ? 'Space' : k, bubbles: true, cancelable: true }); el.dispatchEvent(e); await sleep(50); return e.defaultPrevented; };
  btn.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true })); btn.focus(); let S = read();
  ok(await press(btn, ' ') && !eq(read(), S), 'Espaco depois de CLICAR num botao: surpreende');
  btn.blur(); await press(d.body, 'Tab'); btn.focus(); S = read();
  ok(!(await press(btn, ' ')) && eq(read(), S), 'Espaco num botao alcancado por TAB: e do botao, nao sorteia');
  ok(!$('tip').hidden && $('tip').textContent === DICT.pt['view.grid'], 'a dica aparece com o foco do teclado');
  $('s-sw').focus(); ok($('tip').textContent === DICT.pt['par.sw.tip'], 'no slider, a dica do rotulo');
  await press($('s-sw'), 'Escape'); ok($('tip').hidden, 'Esc fecha a dica');
  const st = d.querySelector('[data-style="celtic"]'); st.focus(); st.click(); await sleep(50);
  ok(d.activeElement?.dataset.style === 'celtic', 'escolher um estilo nao perde o foco');
  btn.dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true }));
});

await group('Resolucao do PNG', async () => {
  const sel = $('png-scale'), note = () => $('png-size').textContent;
  await a.size(400, 400); ok(sel.value === '2' && /800 × 800/.test(note()), 'padrao 2x, com o tamanho escrito');
  sel.value = '4'; sel.dispatchEvent(new w.Event('change')); ok(/1600 × 1600/.test(note()), '4x: 1600 x 1600');
  w.setRatio(16, 9); await sleep(50); ok(/1600 × 900/.test(note()), 'acompanha o canvas');
  const b = await open(null, w.localStorage.getItem('vf-ui')); ok(b.$('png-scale').value === '4', 'a escolha fica lembrada'); a.errors.push(...b.errors); b.w.close();
});

// ── Lote 3 (DEC-031) ────────────────────────────────────────────────────────
await group('Controle sem efeito', async () => {
  // A tabela contra os geradores: quem está nela nunca age; quem não está age em algum seed.
  const V = { comp: [0, 0.3, 0.55, 0.8, 1], sym: [0, 0.2, 0.5, 0.8, 1], sw: [0.2, 3.6], fill: [0, 0.5, 1] };
  const acts = (st, ty, k, seeds) => {
    for (let seed = 1; seed <= seeds; seed++) {
      const g = V[k].map(v => { const a = { comp: 0.55, sym: 0.5, sw: 1.2, fill: 0.3, [k]: v }; return generateContent(st, ty, 200, 200, 184, a.comp, a.sym, seed, PALETTES[0], a.sw, a.fill); });
      if (g.some(x => x !== g[0])) return true;
    }
    return false;
  };
  const wrong = [];
  for (const [st, types] of Object.entries(TYPES_BY_STYLE)) for (const ty of types) for (const k of Object.keys(V)) {
    const listed = !!INERT[k]?.includes(`${st}/${ty}`);
    if (acts(st, ty, k, listed ? 40 : 200) === listed) wrong.push(`${k} ${st}/${ty}${listed ? ' (age)' : ' (nao age)'}`);
  }
  ok(wrong.length === 0, `a tabela bate com os geradores nos 53 tipos (diferem: ${wrong})`);
  w.selectStyle('artdeco'); w.selectType('medallion'); await sleep(40); const v = $('s-sym').value;
  ok($('s-sym').disabled && $('note-sym').textContent === 'Simetria não muda nada no tipo medalhão. Para repetir o desenho, use Repetir, abaixo.' && !$('s-comp').disabled, 'Simetria apagada no medalhao, com o motivo');
  d.querySelector('[data-lock="sym"]').click(); w.selectType('pattern'); await sleep(40);
  ok(!$('s-sym').disabled && $('note-sym').hidden && $('s-sym').value === v && d.querySelector('[data-lock="sym"]').classList.contains('on'), 'volta ao trocar de tipo, com o valor e o cadeado');
  d.querySelector('[data-lock="sym"]').click();
  w.setMode('pixel'); await sleep(40); ok($('s-sw').disabled && $('s-seed').disabled && !$('s-comp').disabled && !$('note-style').hidden, 'pixel art: traco, preenchimento e seed avisam');
  w.setMode('vector'); await sleep(40);
});

// ── Repetir (DEC-033) ───────────────────────────────────────────────────────
await group('Repetir', async () => {
  // Nos geradores: as cópias cabem no canvas, mudam o desenho e têm o número pedido, nos 53 tipos.
  const out = [], same = [], count = [], REPS = ['mirror', 'spin-3', 'ring-2', 'ring-5', 'grid-3', 'grid-8'];
  for (const [W, H] of [[400, 400], [400, 225]]) for (const [st, types] of Object.entries(TYPES_BY_STYLE)) for (const ty of types) {
    srcState.w = W; srcState.h = H; // molduras e padrões leem o canvas do state
    const draw = sw => generateContent(st, ty, W / 2, H / 2, Math.min(W, H) * 0.46, 0.55, 0.5, 77, PALETTES[0], sw, 0.3), one = draw(1.2);
    for (const rep of REPS) {
      const svg = repeatArt(draw, rep, W, H, 1.2); let bad = 0, all = 0;
      trace(svg, 8, (x, y) => { all++; if (!(x >= -1 && y >= -1 && x <= W + 1 && y <= H + 1)) bad++; });
      if (bad || !all) out.push(`${st}/${ty} ${rep} ${W}x${H}`);
      if (svg === one) same.push(`${st}/${ty} ${rep}`);
      if ((svg.match(/<g transform="matrix/g) || []).length !== (rep === 'mirror' ? 2 : +rep.split('-')[1])) count.push(`${st}/${ty} ${rep}`);
    }
    if (repeatArt(draw, 'none', W, H, 1.2) !== one) same.push(`${st}/${ty} none`);
  }
  ok(out.length === 0, `as copias cabem no canvas, em 53 tipos, 6 arranjos e 2 formatos (falham: ${out.length} ${out.slice(0, 4)})`);
  ok(same.length === 0 && count.length === 0, `sai o numero pedido de copias; sem repetir, o desenho e o de sempre (falham: ${same.slice(0, 3)} ${count.slice(0, 3)})`);
  srcState.w = srcState.h = 400;
  // Anel: nenhuma cópia encosta na vizinha.
  const hit = []; for (const [st, types] of Object.entries(TYPES_BY_STYLE)) for (const ty of types) {
    const svg = repeatArt(sw => generateContent(st, ty, 200, 200, 184, 0.55, 0.5, 77, PALETTES[0], sw, 0.3), 'ring-6', 400, 400, 1.2);
    const first = svg.slice(0, svg.indexOf('<g transform="matrix', 10)); let bad = 0;
    trace(first, 5, (x, y) => { if (Math.abs(x - 200) > Math.tan(Math.PI / 6) * (200 - y) + 1) bad++; });
    if (bad) hit.push(`${st}/${ty}`);
  }
  ok(hit.length === 0, `no anel, cada copia fica na propria fatia (falham: ${hit})`);
  // Na tela.
  w.setRatio(1, 1); w.selectStyle('artdeco'); w.selectType('medallion'); await sleep(40);
  const chip = k => d.querySelector(`[data-rep="${k}"]`), copies = () => d.querySelectorAll('#main-svg > g').length, plain = art();
  ok(REP_KINDS.every(k => chip(k)) && chip('none').getAttribute('aria-pressed') === 'true' && $('copies-row').hidden, 'comeca desligado, sem pedir numero');
  chip('mirror').click(); await sleep(40); ok(copies() === 2 && $('copies-row').hidden && $('note-sym').textContent === 'Simetria não muda nada no tipo medalhão.', 'espelho: duas copias, sem numero; o aviso da Simetria para de sugerir');
  const sl = $('s-copies'); chip('ring').click(); sl.value = 4; sl.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(200); sl.dispatchEvent(new w.Event('change'));
  ok(copies() === 4 && !$('copies-row').hidden && $('crumb').textContent.endsWith('anel ×4'), 'anel: 4 copias, com o numero a vista e no nome');
  sl.value = 7; sl.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(200); sl.dispatchEvent(new w.Event('change'));
  ok(copies() === 7 && $('sv-copies').textContent === '7' && d.querySelectorAll('#vt1 svg > g').length === 7, 'o controle muda o numero, no desenho e nas miniaturas');
  chip('grid').click(); await sleep(40); ok(copies() === 7, 'trocar de arranjo mantem o numero');
  w.undo(); await sleep(40); ok(chip('ring').getAttribute('aria-pressed') === 'true' && copies() === 7, 'desfazer volta o arranjo');
  w.undo(); await sleep(40); ok(copies() === 4 && $('s-copies').value === '4', 'e o numero');
  ok(await until(() => /&a=ring-4&/.test(w.location.hash)), 'entra no link');
  const b = await open(null, null, { hash: w.location.hash }); ok(b.d.querySelectorAll('#main-svg > g').length === 4 && b.d.querySelector('[data-rep="ring"]').getAttribute('aria-pressed') === 'true', 'e o link abre com ele'); a.errors.push(...b.errors); b.w.close();
  chip('none').click(); await sleep(40); ok(art() === plain && await until(() => !/[&]a=/.test(w.location.hash)), 'desligar devolve o desenho e o link de sempre');
  const evil = ['ring-9', 'ring-1', 'spin', 'ring-4"><script>', 'mirror-2', '__proto__'].filter(v => { const r = decode('#s=celtic&t=knot&c=50&y=50&w=12&f=0&p=0&seed=9&cw=400&ch=400&a=' + encodeURIComponent(v)); return r.s.rep !== 'none' || r.clean; });
  ok(evil.length === 0, `arranjo estranho no link cai no padrao, com aviso (passam: ${evil})`);
  // Desenho pesado: menos cópias, e a tela diz.
  w.selectStyle('organic'); w.selectType('flow'); $('s-seed').value = 500; $('s-seed').dispatchEvent(new w.Event('change')); $('s-comp').value = 100; $('s-sym').value = 100; chip('grid').click(); sl.value = 8; sl.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(260);
  ok(copies() < 8 && copies() >= 2 && art().length < WEIGHT_MAX * 1.15 && !$('note-rep').hidden && $('note-rep').textContent.includes(String(copies())), `desenho pesado sai com menos copias, e avisa (${copies()}, ${Math.round(art().length / 1024)} KB)`);
  w.selectStyle('minimal'); w.selectType('circle'); await sleep(40); ok(copies() === 8 && $('note-rep').hidden, 'tipo leve volta ao numero pedido');
  await a.text('OM'); w.showAsGlyph(); await sleep(60); ok(d.querySelectorAll('#main-svg text').length === 8, 'o texto tambem repete'); await a.text('');
  w.setMode('pixel'); await sleep(40); ok(chip('ring').disabled && !$('note-rep').hidden, 'pixel art: apagado, com o motivo'); w.setMode('vector'); await sleep(40);
  // Surpreender.
  let on = 0, spinBad = 0; const N = 240;
  for (let i = 0; i < N; i++) { w.surprise(); const q = d.querySelector('#rep-chips [aria-pressed="true"]').dataset.rep; if (q !== 'none') on++; if (q === 'spin' && ['pattern', 'tessellation', 'girih', 'flow', 'tree'].includes(read().type)) spinBad++; }
  ok(on > N * 0.12 && on < N * 0.42 && spinBad === 0, `Surpreender repete de vez em quando (${on} em ${N}), sem giro onde embola`);
  chip('ring').click(); d.querySelector('[data-lock="rep"]').click(); let held = 0; for (let i = 0; i < 12; i++) { w.surprise(); if (chip('ring').getAttribute('aria-pressed') === 'true') held++; }
  ok(held === 12, 'o cadeado segura o arranjo'); d.querySelector('[data-lock="rep"]').click(); chip('none').click(); await sleep(40);
});

// ── Estilo do traço e tremido (DEC-034) ─────────────────────────────────────
await group('Traco', async () => {
  // Nos geradores, 53 tipos e dois formatos de canvas.
  const same = [], broken = [], out = [], far = [], fat = [], still = [], CASES = [['dashed', 0], ['dotted', 0], ['double', 0], ['solid', 0.3], ['solid', 1], ['double', 0.5]];
  const over = (svg, W, H) => { let n = 0; trace(svg, 6, (x, y) => { n = Math.max(n, -x, -y, x - W, y - H); }); return n; }; // quanto passa da borda
  for (const [W, H] of [[400, 400], [400, 225]]) for (const [st, types] of Object.entries(TYPES_BY_STYLE)) for (const ty of types) {
    srcState.w = W; srcState.h = H;
    const id = `${st}/${ty}`, one = generateContent(st, ty, W / 2, H / 2, Math.min(W, H) * 0.46, 0.55, 0.5, 77, PALETTES[0], 1.2, 0.3), o = { sw: 1.2, bg: '#fedcba', seed: 77, w: W, h: H };
    if (strokeArt(one, { ...o, line: 'solid', wob: 0 }) !== one) broken.push(id + ' desligado');
    for (const [line, wob] of CASES) {
      const svg = strokeArt(one, { ...o, line, wob }), k = `${id} ${line} ${wob}`;
      if (svg === one) same.push(k);
      if (/NaN|undefined|Infinity/.test(svg) || (svg.match(/<g[ >]/g) || []).length !== (one.match(/<g[ >]/g) || []).length) broken.push(k);
      if (wob) {
        if (over(svg, W, H) > over(one, W, H) + 0.5) out.push(`${k}: ${over(one, W, H).toFixed(1)} -> ${over(svg, W, H).toFixed(1)}`);
        if (wob < 0.5 && silhouetteIoU(occupancy(one, W, H), occupancy(svg, W, H)) < 0.6) far.push(k);
        const was = new Set(one.match(/ d="[^"]*"/g)); if ((svg.match(/ d="[^"]*"/g) || []).some(x => was.has(x) && !/M 0 0|M 400 0/.test(x) && x.length > 60)) still.push(k);
      }
      // Duplo: o miolo nunca leva preenchimento, que sairia dobrado, e a tinta de acento é a mesma.
      if (line === 'double' && (/class="gap"/.test(svg) === false || svg.match(/<[^>]*class="gap"[^>]*>/g).some(g => !g.includes('fill="none"') || !g.includes('#fedcba') || g.includes('fill-opacity')) || (svg.match(/fill-opacity/g) || []).length !== (one.match(/fill-opacity/g) || []).length)) fat.push(k);
    }
  }
  srcState.w = srcState.h = 400;
  ok(same.length === 0 && broken.length === 0, `os ${CASES.length} tracos agem nos 53 tipos, e desligados devolvem o desenho de sempre (nao agem: ${same.length} ${same.slice(0, 4)} · quebram: ${broken.slice(0, 4)})`);
  ok(out.length === 0 && far.length === 0 && still.length === 0, `tremido: dentro do canvas, reconhecivel e em todo elemento (saem: ${out.slice(0, 3)} · mudam demais: ${far.slice(0, 3)} · parados: ${still.slice(0, 3)})`);
  ok(fat.length === 0, `duplo: miolo na cor do fundo, sem dobrar o preenchimento (falham: ${fat.slice(0, 4)})`);
  const probe = '<line x1="50" y1="200" x2="350" y2="200" fill="none" stroke="#000000" stroke-width="W"/>', dashOf = v => strokeArt(probe.replace('W', v), { line: 'dashed', wob: 0, sw: v, bg: '#fff', seed: 1, w: 400, h: 400 }).match(/dasharray="([\d.]+)/)[1];
  ok(+dashOf(2) === 2 * dashOf(1), 'o tracejado acompanha a espessura (miniaturas e copias)');
  const full = strokeArt('<circle cx="200" cy="200" r="50" fill="#c8a96e" stroke="#c8a96e" stroke-width="1" fill-opacity="0.5"/>', { line: 'double', wob: 0, sw: 1, bg: '#ffffff', seed: 1, w: 400, h: 400 });
  ok((full.match(/fill="#c8a96e"/g) || []).length === 1 && (full.match(/fill-opacity/g) || []).length === 1 && full.includes('class="gap"'), 'desenho so de formas cheias: o duplo age, e o preenchimento sai uma vez so');
  const shake = () => strokeArt(probe.replace('W', 1), { line: 'solid', wob: 0.6, sw: 1, bg: '#fff', seed: 5, w: 400, h: 400 }), first = shake(); generateContent('organic', 'leaf', 200, 200, 184, 0.5, 0.5, 9, PALETTES[0], 1, 0);
  ok(shake() === first, 'o tremido so depende do seed do desenho, nao do que foi desenhado antes');
  const join = strokeArt('<line x1="80" y1="90" x2="200" y2="210" stroke-width="1"/><g transform="translate(200 210) rotate(90)"><line x1="0" y1="0" x2="60" y2="0" stroke-width="1"/></g>', { line: 'solid', wob: 1, sw: 1, bg: '#fff', seed: 5, w: 400, h: 400 });
  const ends = []; for (const part of [join.slice(0, join.indexOf('<g')), join.slice(join.indexOf('<g'))]) { const p = []; trace(part, 2, (x, y) => p.push([x, y])); ends.push(p); }
  ok(Math.hypot(ends[0].at(-1)[0] - ends[1][0][0], ends[0].at(-1)[1] - ends[1][0][1]) < 0.1, 'linhas que se encontram continuam se encontrando, tambem dentro de grupo girado');
  // Na tela.
  w.setRatio(1, 1); w.selectPal(0); w.selectStyle('artdeco'); w.selectType('medallion'); if (read().fill !== 30) slide('s-fill', 30); $('s-fill').dispatchEvent(new w.Event('change')); await sleep(180);
  const chip = k => d.querySelector(`[data-line="${k}"]`), on = k => chip(k).getAttribute('aria-pressed') === 'true', plain = art(), gaps = q => [...d.querySelectorAll(q + ' .gap')];
  ok(LINES.every(k => chip(k)) && on('solid') && $('s-wob').value === '0' && !/dasharray|class="gap"/.test(plain), 'comeca desligado');
  chip('dashed').click(); await sleep(40); ok(/stroke-dasharray/.test(art()) && /stroke-dasharray/.test($('vt1').innerHTML) && $('crumb').textContent.endsWith('tracejado'), 'tracejado: no desenho, nas miniaturas e no nome');
  slide('s-wob', 40); await sleep(180); $('s-wob').dispatchEvent(new w.Event('change')); const both = art();
  ok(/stroke-dasharray/.test(both) && !/<circle[^>]*r="[2-9]\d/.test(both) && $('sv-wob').textContent === '40', 'o tremido combina com o tracejado');
  ok(await until(() => /&l=dashed&z=40&/.test(w.location.hash)), 'os dois entram no link');
  const b = await open(null, null, { hash: w.location.hash }); ok(b.$('main-svg').innerHTML === both && b.$('s-wob').value === '40' && b.d.querySelector('[data-line="dashed"]').getAttribute('aria-pressed') === 'true', 'e o link abre igual'); a.errors.push(...b.errors); b.w.close();
  w.undo(); await sleep(40); ok(on('dashed') && $('s-wob').value === '0', 'desfazer volta o tremido'); w.undo(); await sleep(40); ok(on('solid') && art() === plain && await until(() => !/&[lz]=/.test(w.location.hash)), 'e o estilo; o desenho e o link sao os de sempre');
  chip('dotted').click(); await sleep(60); ok(/stroke-dasharray="0.01 /.test(art()) && /stroke-dasharray/.test($('vt0').innerHTML) && !/stroke-dasharray="0.01 /.test($('vt0').innerHTML), 'pontilhado: na miniatura o ponto tem comprimento, senao some no WebKit (FIX-011)');
  const n = () => +$('meta').textContent.match(/~(\d+)/)[1], n0 = n(); chip('double').click(); await sleep(60); ok(gaps('#main-svg').length > 3 && n() === n0, 'duplo: o miolo nao entra na conta de elementos');
  // Trocar o fundo repinta o miolo sem redesenhar: o ornamento feito à mão fica.
  w.toggleDraw(); const h = $('svg-holder'), ev = (t, x, y) => (t === 'pointerdown' ? h : d).dispatchEvent(new w.PointerEvent(t, { bubbles: true, clientX: x, clientY: y, pointerId: 1 }));
  ev('pointerdown', 10, 10); for (let i = 0; i < 8; i++) ev('pointermove', 20 + i * 15, 30 + i * 9); ev('pointerup', 150, 100); w.toggleDraw();
  const hand = d.querySelectorAll('#main-svg > g').length; w.toggleBg(); w.toggleBg();
  ok(hand === 1 && d.querySelectorAll('#main-svg > g').length === 1 && gaps('#main-svg').every(e => e.getAttribute('stroke') === '#111111') && gaps('#var-grid').length > 3 && gaps('#var-grid').every(e => e.getAttribute('stroke') === '#111111'), 'trocar o fundo repinta o miolo, no desenho e nas miniaturas, e o ornamento a mao fica');
  await sleep(220); const last = decodeURIComponent($('hist-row').lastElementChild.querySelector('img').src);
  ok(/bg-rect"[^>]*fill="#111111"/.test(last) && !/class="gap"[^>]*stroke="#fff|stroke="#ffffff"[^>]*class="gap"/.test(last), 'a miniatura do historico sai com o fundo novo (FIX-010)');
  w.toggleBg(); w.selectRep('ring'); await sleep(60); ok(d.querySelectorAll('#main-svg > g').length === +$('s-copies').value && gaps('#main-svg > g:last-of-type').length > 3, 'as copias do Repetir levam o traco'); w.selectRep('none');
  w.selectStyle('organic'); w.selectType('flow'); $('s-seed').value = 500; $('s-seed').dispatchEvent(new w.Event('change')); slide('s-comp', 100); slide('s-sym', 100); slide('s-wob', 50); w.selectRep('grid');
  const told = await until(() => !$('note-rep').hidden); // o aviso vem depois das miniaturas, que aqui sao pesadas
  ok(told && art().length < WEIGHT_MAX * 1.35, `o limite de peso conta o traco (${Math.round(art().length / 1024)} KB)`); w.selectRep('none');
  await a.text('OM'); w.showAsGlyph(); await sleep(60); ok(d.querySelectorAll('#main-svg text').length === 2 && d.querySelectorAll('#main-svg text.gap').length === 1 && !$('note-wob').hidden && $('note-wob').textContent === DICT.pt['line.wobText'], 'texto: aceita o estilo, e a tela diz que a letra nao treme');
  await a.text(''); w.setMode('pixel'); await sleep(40); ok(chip('dashed').disabled && $('s-wob').disabled && !$('note-line').hidden && !$('note-wob').hidden, 'pixel art: apagados, com o motivo'); w.setMode('vector'); await sleep(40);
  const evil = ['l=solidx', 'l=<script>', 'l=__proto__', 'z=101', 'z=-3', 'z=4.5', 'z=abc'].filter(v => { const r = decode('#s=celtic&t=knot&c=50&y=50&w=12&f=0&p=0&seed=9&cw=400&ch=400&' + v); return r.clean || r.s.line !== 'solid' || r.s.wob !== 0; });
  ok(evil.length === 0, `traco estranho no link cai no padrao, com aviso (passam: ${evil})`);
  // Surpreender.
  let styled = 0, both2 = 0, blot = 0; const N = 300; const seen = new Set();
  for (let i = 0; i < N; i++) { w.surprise(); const l = d.querySelector('#line-chips [aria-pressed="true"]').dataset.line, z = +$('s-wob').value, r = d.querySelector('[data-rep="none"]').getAttribute('aria-pressed') === 'false'; if (l !== 'solid' || z) { styled++; seen.add(l); if (r) both2++; } if (l === 'double' && ['ornament', 'phyllotaxis'].includes(read().type)) blot++; }
  ok(styled > N * 0.14 && styled < N * 0.38 && seen.size === 4 && blot === 0 && both2 < N * 0.14, `Surpreender mexe no traco de vez em quando (${styled} em ${N}; junto do Repetir, ${both2}), sem duplo onde empasta`);
  plainArt(); chip('dotted').click(); slide('s-wob', 33); for (const k of ['line', 'wob']) d.querySelector(`[data-lock="${k}"]`).click();
  let held = 0; for (let i = 0; i < 12; i++) { w.surprise(); if (on('dotted') && $('s-wob').value === '33') held++; }
  ok(held === 12, 'os cadeados seguram o estilo e o tremido'); for (const k of ['line', 'wob']) d.querySelector(`[data-lock="${k}"]`).click();
});

await group('Texto que o tipo ignora', async () => {
  w.selectStyle('organic'); w.selectType('leaf'); await a.text('aura');
  ok(!$('text-note').hidden && $('text-note-msg').textContent.includes('folha'), 'aviso com o nome do tipo');
  w.showAsGlyph(); await sleep(60);
  ok(read().style === 'minimal' && read().type === 'glyph' && d.querySelector('#main-svg text')?.textContent === 'aura' && $('text-note').hidden, '«Mostrar como glifo» leva o texto junto');
  ok($('s-comp').disabled && !$('s-sw').disabled, 'com o texto no desenho, so o traco age');
  await a.text('OUTRO'); $('tv-ta').dispatchEvent(new w.Event('change')); await sleep(40); w.selectFont('monospace'); await sleep(40);
  w.undo(); w.undo(); await sleep(60);
  ok($('tv-ta').value === 'aura' && d.querySelector('#main-svg text').textContent === 'aura' && /serif/.test(d.querySelector('#main-svg text').getAttribute('font-family')), 'desfazer volta o texto e a fonte');
  await a.text('');
});

await group('Historico guarda fundo, modo e cores', async () => {
  w.selectStyle('organic'); w.selectType('flower'); w.selectPal(1); await sleep(40);
  const bg = () => d.querySelector('#main-svg .bg-rect').getAttribute('fill');
  w.toggleBg(); w.undo(); await sleep(40); ok(bg() === PALETTES[1].bg, 'desfazer volta o fundo');
  w.setMode('pixel'); await sleep(40); w.undo(); await sleep(40); ok($('mb-vec').getAttribute('aria-pressed') === 'true' && $('main-svg').style.display !== 'none', 'desfazer volta do pixel art');
  w.selectPal(5); w.selectPal(2); await sleep(210);
  const svgOf = e => decodeURIComponent(e.querySelector('img').src), row = [...$('hist-row').children], red = svgOf(row.at(-2));
  ok(red.includes(PALETTES[5].stroke) && red.includes(PALETTES[5].bg) && !red.includes(PALETTES[2].stroke), 'miniatura pintada depois sai com as cores dela, nao com as atuais');
});

await group('Paleta aleatoria', async () => {
  let min = 99, bad = 0; const seen = new Set();
  for (let i = 0; i < 2000; i++) { const p = randomPalette(), [s, , b] = p.split('-'); seen.add(p); min = Math.min(min, contrast(s, b)); if (!CUSTOM_PAL.test(p)) bad++; }
  ok(min >= 4.5 && bad === 0 && seen.size > 1990, `2000 sorteios: contraste minimo ${min.toFixed(2)}, ${seen.size} diferentes, ${bad} mal formadas`);
  w.shufflePalette(); await sleep(60); const sw = d.querySelector('[data-pal="custom"]'), html1 = art();
  ok(sw?.getAttribute('aria-pressed') === 'true' && $('pal-label').textContent === 'Aleatória', 'vira a paleta atual, numa amostra propria');
  w.selectPal(0); await sleep(40); d.querySelector('[data-pal="custom"]').click(); await sleep(40); ok(art() === html1, 'da para voltar a ela pela amostra');
  const broken = []; for (const [st, types] of Object.entries(TYPES_BY_STYLE)) for (const ty of types) { w.selectStyle(st); w.selectType(ty); if (/undefined|NaN|null/.test(art())) broken.push(ty); }
  ok(broken.length === 0, `os 53 tipos desenham com paleta propria (falham: ${broken})`);
});

await group('Link do desenho', async () => {
  let copied = ''; Object.defineProperty(w.navigator, 'clipboard', { configurable: true, value: { writeText: x => { copied = x; return Promise.resolve(); } } });
  const cases = [
    () => { w.selectStyle('celtic'); w.selectType('knot'); w.selectPal(3); },
    () => { w.setRatio(210, 297); w.toggleBg(); w.selectStyle('islamic'); w.selectType('girih'); },
    () => { w.shufflePalette(); w.selectStyle('organic'); w.selectType('mandala'); },
    () => { $('tv-ta').value = `<i>&"'#%+ ☽`; $('tv-ta').dispatchEvent(new w.Event('input')); w.showAsGlyph(); w.selectFont('cursive'); },
  ];
  const bad = [];
  for (const [i, f] of cases.entries()) {
    f(); await sleep(60); w.copyLink(); await sleep(10);
    const b = await open(null, null, { hash: copied.slice(copied.indexOf('#')) });
    if (b.art() !== art().replace(/ (width|height)="\d+"(?= viewBox)/g, '') && b.art() !== art()) bad.push(i);
    a.errors.push(...b.errors); b.w.close();
  }
  ok(bad.length === 0, `abrir o link da o mesmo SVG, byte a byte, em ${cases.length} casos (falham: ${bad})`);
  ok(!$('toast').hidden && $('toast').textContent.includes(DICT.pt['link.copied']), 'aviso de link copiado');
  ok(await until(() => '#' + copied.split('#')[1] === w.location.hash) && w.history.length === 1, 'o endereco acompanha o desenho sem encher o historico do navegador');
  w.setMode('pixel'); ok(await until(() => /m=pixel/.test(w.location.hash)), 'o modo entra no link'); w.setMode('vector'); await a.text(''); w.selectFont('serif');
  // Ida e volta por sorteio: todo retrato possível sobrevive.
  const rnd = n => Math.floor(Math.random() * n), pick = l => l[rnd(l.length)]; let lost = 0;
  for (let i = 0; i < 3000; i++) {
    const style = pick(STYLES).id, S = { style, type: pick(TYPES_BY_STYLE[style]), comp: rnd(101) / 100, sym: rnd(101) / 100, sw: (2 + rnd(35)) / 10, fill: rnd(101) / 100, pal: rnd(2) ? rnd(8) : randomPalette(), seed: 1 + rnd(999), w: 50 + rnd(2951), h: 50 + rnd(2951), bg: pick(['palette', 'white', 'dark']), mode: pick(['vector', 'pixel']), text: pick(['', 'a b', 'é☽&=#', '日本']), font: pick(FONTS), rep: pick(['none', 'mirror', 'spin-2', 'ring-8', 'grid-5']), line: pick(LINES), wob: rnd(2) ? 0 : rnd(101) / 100 };
    const r = decode(encode(S)); if (!r?.clean || !eq(r.s, S)) lost++;
  }
  ok(lost === 0, `3000 desenhos sorteados: ida e volta sem perda (${lost} perdidos)`);
});

await group('Link hostil', async () => {
  const evil = ['#', '#lixo', '#s=__proto__&t=x', '#s=constructor', '#s=artdeco&t=<img src=x onerror=alert(1)>&c=-5&y=1e9&w=NaN&f=&p=99&seed=0&cw=9999999&ch=0',
    '#s=minimal&t=glyph&x=%3C/text%3E%3Cscript%3Ewindow.pwn=1%3C/script%3E%3Cimg%20src=x%20onerror=window.pwn=1%3E&ff=serif%22onload=%22window.pwn=1',
    '#s=artdeco&p=%22%3E%3Cscript%3E-aaaaaa-bbbbbb', '#s=artdeco&p=1a2b3c-zzzzzz-ffffff&m=evil&b=url(x)', '#%E0%A4%A', '#s=minimal&t=glyph&x=' + 'W'.repeat(5000)];
  const bad = [];
  for (const h of evil) {
    const b = await open(null, null, { hash: h }); await sleep(60);
    const s = b.d.getElementById('main-svg');
    if (b.errors.length || b.w.pwn || b.art().length < 200 || s.querySelector('script, img, [onload], [onerror]') || /NaN|undefined/.test(b.art()) || +b.$('cw').value > 3000 || b.$('tv-ta').value.length > 64) bad.push(h.slice(0, 40));
    b.w.close();
  }
  const lists = evil.map(decode).filter(Boolean).filter(({ s }) => !TYPES_BY_STYLE[s.style]?.includes(s.type) || !FONTS.includes(s.font) || !['palette', 'white', 'dark'].includes(s.bg) || !['vector', 'pixel'].includes(s.mode) || !(PALETTES[s.pal] || CUSTOM_PAL.test(s.pal)));
  ok(lists.length === 0, `nenhum valor fora das listas passa da leitura (${JSON.stringify(lists[0]?.s) ?? ''})`);
  ok(bad.length === 0, `${evil.length} links estragados ou maliciosos: abre, desenha e nada executa (falham: ${bad})`);
  const b = await open(null, null, { hash: evil[4] }); ok(!b.$('toast').hidden && b.$('toast').textContent.includes(DICT.pt['link.bad']), 'avisa que parte do link nao foi lida');
  b.w.location.hash = '#s=celtic&t=cross&c=50&y=50&w=12&f=0&p=4&seed=9&cw=400&ch=400&r=1';
  ok(await until(() => b.read().type === 'cross' && b.read().seed === 9 && !b.$('btn-undo').disabled), 'colar outro link na mesma aba troca o desenho e entra no desfazer');
  // A corrida do endereço: a atualização atrasada (250 ms) dispara DEPOIS de alguém colar um link e
  // ANTES de a página lê-lo. Aqui ela é disparada à mão nesse instante exato, em vez de torcer pela sorte.
  let late = null; const plain = b.w.setTimeout.bind(b.w);
  b.w.setTimeout = (fn, ms, ...x) => { if (ms === 250) { late = fn; return 0; } return plain(fn, ms, ...x); };
  b.w.newSeed(); await until(() => late);
  b.w.location.hash = '#s=celtic&t=cross&c=50&y=50&w=12&f=0&p=4&seed=420&cw=400&ch=400&r=1'; late();
  ok(await until(() => b.read().seed === 420), 'link colado no instante em que o endereco ia ser atualizado nao se perde');
  b.w.setTimeout = plain; b.w.newSeed(); b.w.undo(); await until(() => /seed=420/.test(b.w.location.hash));
  b.w.location.hash = '#lixo'; ok(await until(() => /^#s=celtic/.test(b.w.location.hash)) && b.read().seed === 420, 'colar lixo nao muda o desenho, e o endereco volta a descreve-lo');
  b.w.close();
  const c = await open(null, null, { hash: `#s=celtic&t=cross&c=50&y=50&w=12&f=0&p=4&seed=9&cw=400&ch=400&r=${ART_REV + 1}` }); ok(c.$('toast').textContent.includes(DICT.pt['link.rev']), 'link de outra revisao dos geradores avisa que pode ter mudado'); c.w.close();
  const base = createHash('sha1').update(readFileSync(path.join(ROOT, 'scripts', 'regress-baseline.json'), 'utf8').replace(/\r\n/g, '\n')).digest('hex');
  // Mudou a linha de base? Se uma saída ANTIGA mudou, suba ART_REV (src/core/state.js). Em todo caso, atualize este par.
  const REV = { rev: 1, baseline: '07987581fa3e664bd0d45bdfbc00eeafca0d0ea2' };
  ok(REV.rev === ART_REV && REV.baseline === base, `ART_REV acompanha a linha de base do regress (rev ${ART_REV}, ${base.slice(0, 8)})`);
});

await group('Favoritos', async () => {
  const b = await open(), $b = b.$, grid = $b('fav-grid'), W = b.w, stored = () => JSON.parse(W.localStorage.getItem('vf-favs')).items;
  const toast = k => $b('toast').textContent.includes(DICT.pt[k].split('{')[0]);
  ok(grid.children.length === 0 && !$b('fav-empty').hidden, 'comeca vazio, com a explicacao');
  W.saveFav(); const first = b.art(); W.selectStyle('celtic'); await sleep(60); W.saveFav(); await sleep(80);
  ok(grid.children.length === 2 && stored().length === 2 && $b('fav-count').textContent === '2 salvos' && [...grid.children].every(e => e.querySelector('img')), 'salvar: na tela, gravado e com miniatura');
  W.saveFav(); ok(grid.children.length === 2 && toast('fav.dup'), 'o mesmo desenho nao entra duas vezes');
  grid.children[1].children[0].click(); await sleep(60); ok(b.art() === first && !$b('btn-undo').disabled, 'abrir traz o desenho e entra no desfazer');
  const keep = stored(); grid.children[0].children[1].click(); ok(stored().length === 1 && toast('fav.removed'), 'remover');
  $b('toast').querySelector('button').click(); ok(eq(stored(), keep), 'desfazer a remocao devolve na mesma posicao');
  // Importar: junta, não repete, ignora lixo.
  const file = o => ({ size: 100, text: async () => (typeof o === 'string' ? o : JSON.stringify(o)) });
  const imp = async o => { Object.defineProperty($b('fav-file'), 'files', { configurable: true, value: [file(o)] }); $b('fav-file').dispatchEvent(new W.Event('change')); await sleep(40); };
  await imp({ items: [keep[0], 's=organic&t=leaf&c=1&y=2&w=12&f=0&p=0&seed=5&cw=400&ch=400&r=1', '<script>', 7, null, 's=nada'] });
  ok(eq(stored().slice(0, 2), keep) && stored().length === 3 && toast('fav.imported'), 'importar junta so o que e novo e valido, sem mexer nos atuais');
  const n = stored().length; for (const x of ['nao e json', '[]', '{"items":"x"}', '{"items":[]}']) { await imp(x); if (!toast('fav.badFile')) ok(false, 'arquivo ruim sem aviso: ' + x); }
  ok(stored().length === n, 'arquivo sem favoritos: avisa e nada muda');
  await imp({ items: Array.from({ length: 300 }, (_, i) => `s=celtic&t=knot&c=50&y=50&w=12&f=0&p=0&seed=${i + 1}&cw=400&ch=400&r=1`) });
  ok(stored().length === 200 && toast('fav.importedPart') && eq(stored().slice(0, 2), keep), 'a lista para em 200 e avisa');
  W.saveFav(); W.newSeed(); await sleep(40); W.saveFav(); ok(stored().length === 200, 'lista cheia nao grava por cima');
  a.errors.push(...b.errors); W.close();
  const c = await open(null, null, { favs: '{"items":["s=celtic&t=knot&c=50&y=50&w=12&f=0&p=0&seed=3&cw=400&ch=400&r=1", "x"]}' }); ok(c.$('fav-grid').children.length === 1 && c.$('fav-count').textContent === '1 salvo', 'a proxima visita encontra a lista, sem o que nao se le'); a.errors.push(...c.errors); c.w.close();
  const e = await open(null, null, { before: w2 => { Object.defineProperty(w2, 'localStorage', { get() { throw new Error('bloqueado'); } }); } });
  e.w.saveFav(); ok(e.art().length > 300 && e.$('fav-grid').children.length === 1 && e.$('toast').textContent === DICT.pt['fav.noStore'] && !e.errors.length, 'armazenamento bloqueado: avisa, e o resto funciona'); e.w.close();
});

await group('Rabisco', async () => {
  const seed = read().seed; w.toggleDraw(); const h = $('svg-holder'), ev = (t, x, y) => { const e = new w.PointerEvent(t, { bubbles: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse' }); (t === 'pointerdown' ? h : d).dispatchEvent(e); };
  ev('pointerdown', 10, 10); for (let i = 0; i < 8; i++) ev('pointermove', 20 + i * 15, 30 + i * 9); ev('pointerup', 150, 100);
  ok(d.querySelectorAll('#main-svg > g').length === 1 && read().seed === seed, 'o ornamento feito a mao nao troca o seed do desenho');
  w.copyLink(); await sleep(10); ok($('toast').textContent.includes(DICT.pt['link.copiedSketch']), 'copiar o link avisa que o rabisco nao vai'); w.toggleDraw();
});

await group('Celular', async () => {
  // O jsdom não tem matchMedia: aqui a tela é compacta ou não conforme `small`.
  let small = true; const heard = [];
  const b = await open(null, null, { before: w2 => { w2.matchMedia = q => ({ media: q, get matches() { return small; }, addEventListener: (_, fn) => heard.push(fn) }); } });
  const B = b.d, $b = b.$, app = B.querySelector('.app');
  const css = readFileSync(path.join(ROOT, 'src', 'styles', 'main.css'), 'utf8');
  ok(css.includes(`@media ${COMPACT} {`), 'a condicao da tela compacta e a mesma no CSS e no JS');
  const tabs = [...B.querySelectorAll('#tabs button')], on = () => tabs.filter(x => x.getAttribute('aria-pressed') === 'true').map(x => x.dataset.tab).join();
  ok(tabs.length === 4 && tabs.every(x => { x.click(); return app.dataset.tab === x.dataset.tab && on() === x.dataset.tab; }), 'cada aba abre a parte dela, uma por vez');
  ok([...B.querySelectorAll('.sec')].every(x => tabs.some(y => y.dataset.tab === x.dataset.tab)), 'toda secao mora numa aba');
  ok($b('sec-style').contains($b('mode-seg')), 'Vetor/Pixel art vai para a aba Estilo');
  small = false; heard.forEach(fn => fn()); ok(B.querySelector('.work-bar').contains($b('mode-seg')), 'e volta para a barra do desenho na tela larga');
  small = true; heard.forEach(fn => fn());
  Object.defineProperty(b.w.navigator, 'clipboard', { configurable: true, value: { writeText: async () => {} } });
  b.w.copySVG(); await sleep(10); ok($b('toast').textContent.includes(DICT.pt['st.copied']), 'sem a barra do desenho, o resultado da exportacao sai em aviso');
  // Risco com o dedo.
  const h = $b('svg-holder'), ev = (t, x, y, id = 7) => (t === 'pointerdown' ? h : B).dispatchEvent(new b.w.PointerEvent(t, { bubbles: true, clientX: x, clientY: y, pointerId: id, pointerType: 'touch' }));
  const made = () => B.querySelectorAll('#main-svg > g').length, stroke = end => { ev('pointerdown', 10, 10); for (let i = 0; i < 8; i++) ev('pointermove', 20 + i * 15, 30 + i * 9); ev(end, 150, 100); };
  b.w.toggleDraw(); ok(h.style.touchAction === 'none', 'desenhando, o dedo risca em vez de rolar a tela');
  stroke('pointercancel'); ok(made() === 0 && !$b('draw-overlay'), 'gesto interrompido pelo sistema nao deixa risco nem ornamento');
  ev('pointerdown', 5, 5, 8); ev('pointerdown', 90, 90, 9); ev('pointermove', 60, 60, 9); ev('pointerup', 60, 60, 9); ok(made() === 0, 'o segundo dedo nao entra no risco'); ev('pointerup', 5, 5, 8);
  stroke('pointerup'); ok(made() === 1, 'riscar com o dedo cria o ornamento');
  b.w.toggleDraw(); ok(h.style.touchAction === '', 'saindo do modo Desenhar, o dedo volta a rolar');
  // Dica: depois de um toque o navegador simula o mouse, e o balão ficaria preso.
  const btn = $b('btn-grid'), over = () => btn.dispatchEvent(new b.w.MouseEvent('mouseover', { bubbles: true })), ptr = type => btn.dispatchEvent(new b.w.PointerEvent('pointerdown', { bubbles: true, pointerType: type }));
  ptr('touch'); over(); await sleep(520); const stuck = !$b('tip').hidden;
  ptr('mouse'); B.body.dispatchEvent(new b.w.MouseEvent('mouseover', { bubbles: true })); over(); await sleep(520);
  ok(!stuck && !$b('tip').hidden, 'toque nao abre a dica; o mouse continua abrindo');
  // Rolagem que começou em cima de um controle.
  const sl = $b('s-comp'), was = sl.value; sl.dispatchEvent(new b.w.PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }));
  sl.value = 3; sl.dispatchEvent(new b.w.Event('input', { bubbles: true })); sl.dispatchEvent(new b.w.PointerEvent('pointercancel', { bubbles: true, pointerType: 'touch' }));
  ok(sl.value === was && $b('sv-comp').textContent === was, 'rolar o painel por cima de um controle nao muda o valor');
  // Zoom escolhido sobrevive ao vaivem da barra do navegador.
  const area = $b('canvas-area'); Object.defineProperty(area, 'clientWidth', { value: 390 }); Object.defineProperty(area, 'clientHeight', { value: 300, writable: true });
  await sleep(250); // o redesenho do controle acima, que reenquadra, já passou
  b.w.zoom(0); const fit = $b('zoom-pct').textContent; b.w.zoom(0.25); const mine = $b('zoom-pct').textContent;
  area.clientHeight = 240; b.w.dispatchEvent(new b.w.Event('resize')); await sleep(200); const kept = $b('zoom-pct').textContent;
  b.w.zoom(0); const fit2 = $b('zoom-pct').textContent; area.clientHeight = 300; b.w.dispatchEvent(new b.w.Event('resize')); await sleep(200);
  ok(mine !== fit && kept === mine && fit2 !== fit && $b('zoom-pct').textContent === fit, 'mudar a janela mantem o zoom escolhido e reenquadra quando nao ha escolha');
  a.errors.push(...b.errors); b.w.close();
});

await group('Favoritos com o armazenamento cheio', async () => {
  // Ler funciona, gravar é recusado (FIX-009): o que está na tela não pode sumir no próximo clique.
  let full = false;
  const b = await open(null, null, { before: w2 => { const real = w2.Storage.prototype.setItem; w2.Storage.prototype.setItem = function (k, v) { if (full && k === 'vf-favs') throw new Error('cheio'); return real.call(this, k, v); }; } });
  const n = () => b.$('fav-grid').children.length;
  b.w.saveFav(); full = true; b.w.newSeed(); await sleep(40); b.w.saveFav(); b.w.newSeed(); await sleep(40); b.w.saveFav();
  ok(n() === 3 && b.$('toast').textContent === DICT.pt['fav.noStore'], 'gravacao recusada: os favoritos seguem na tela, com o aviso');
  full = false; b.$('fav-grid').children[2].children[1].click();
  ok(n() === 2 && JSON.parse(b.w.localStorage.getItem('vf-favs')).items.length === 2, 'quando volta a caber, grava a lista da tela');
  a.errors.push(...b.errors); b.w.close();
});

await group('Geral', () => {
  const notBtn = [...d.querySelectorAll('[onclick]')].filter(e => !['BUTTON', 'A'].includes(e.tagName));
  ok(notBtn.length === 0, `todo elemento clicavel e botao ou link (${notBtn.length} fora)`);
  const unnamed = [...d.querySelectorAll('button, select, input, textarea')].filter(e => !e.closest('.toast') && !e.getAttribute('aria-label') && !e.textContent.trim() && !d.querySelector(`label[for="${e.id}"]`));
  ok(unnamed.length === 0, `todo controle tem nome para leitor de tela (sem nome: ${unnamed.map(e => e.id || e.className)})`);
  const icons = [...d.querySelectorAll('use')].filter(u => !d.querySelector(u.getAttribute('href')));
  ok(icons.length === 0, `todo icone existe (faltam: ${icons.map(u => u.getAttribute('href'))})`);
  // Handler inline que não está em window falha calado (Armadilha 8 do CONTEXT).
  const calls = new Set([...d.querySelectorAll('[onclick]')].map(e => e.getAttribute('onclick').match(/^\w+/)[0]));
  const missing = [...calls].filter(f => typeof w[f] !== 'function');
  ok(missing.length === 0, `as ${calls.size} funcoes dos onclick estao em window (faltam: ${missing})`);
  ok(a.errors.length === 0, `zero erros de JS (${a.errors.slice(0, 2)})`);
});

console.log(`\nui: ${total - failed}/${total} · nao olhado: aparencia, corte na tela, contraste, PNG (o jsdom nao desenha).`);
console.log(failed ? `REPROVADO — ${failed} falha(s)` : 'OK — a interface se comporta como o esperado');
process.exit(failed ? 1 : 0);
