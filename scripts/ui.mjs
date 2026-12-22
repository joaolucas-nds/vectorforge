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

import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import esbuild from 'esbuild';
import { JSDOM, VirtualConsole } from 'jsdom';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = process.argv[2] ? path.resolve(process.argv[2]) : path.join(ROOT, 'dist', 'vectorforge.html');
const html = readFileSync(file, 'utf8');
const template = readFileSync(path.join(ROOT, 'src', 'index.html'), 'utf8');

/** Importa módulos puros do src/ (ESM em .js) por um bundle temporário. */
async function loadSrc() {
  const tmp = mkdtempSync(path.join(tmpdir(), 'vf-ui-'));
  const out = path.join(tmp, 'src.mjs');
  try {
    await esbuild.build({
      stdin: { contents: "export { DICT } from './src/core/i18n.js';\nexport { TYPES_BY_STYLE, STYLES, PALETTES, FONTS } from './src/core/state.js';\nexport { occupancy, silhouetteIoU } from './src/core/silhouette.js';", resolveDir: ROOT, loader: 'js' },
      bundle: true, platform: 'node', format: 'esm', outfile: out, logLevel: 'warning',
    });
    return await import(pathToFileURL(out));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
const { DICT, TYPES_BY_STYLE, STYLES, PALETTES, FONTS, occupancy, silhouetteIoU } = await loadSrc();

const sleep = ms => new Promise(r => setTimeout(r, ms));
let total = 0, failed = 0;
// Promessa rejeitada sem tratamento dentro do app conta como falha, em vez de derrubar o instrumento.
process.on('unhandledRejection', e => ok(false, `promessa rejeitada sem tratamento — ${e?.message}`));
/** Uma conferência: imprime OK/XX e conta. */
const ok = (c, m) => { total++; if (!c) failed++; console.log((c ? 'OK  ' : 'XX  ') + m); };
/** Bloco de conferências: exceção no meio reprova o bloco, sem esconder os seguintes. */
async function group(name, fn) {
  console.log('\n' + name);
  try { await fn(); } catch (e) { ok(false, `${name}: excecao — ${e.message}`); }
}

/** Abre o app numa janela nova; `lang` semeia a preferência lembrada. */
async function open(lang) {
  const errors = [];
  const vc = new VirtualConsole(); // sem o ruído de «not implemented» do jsdom
  const dom = new JSDOM(html, {
    runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://localhost/', virtualConsole: vc,
    beforeParse(w) {
      if (lang) w.localStorage.setItem('vf-lang', lang);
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
      style: d.querySelector('.stile.active')?.dataset.style, type: d.querySelector('.tchip.active')?.dataset.type,
      comp: +$('s-comp').value, sym: +$('s-sym').value, sw: +$('s-sw').value, fill: +$('s-fill').value, seed: +$('s-seed').value,
      pal: [...d.querySelectorAll('.pal-swatch')].findIndex(e => e.classList.contains('active')),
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
  const used = [...doc.querySelectorAll('*')].flatMap(e => [e.dataset?.i18n, e.dataset?.i18nTitle, e.dataset?.i18nPh]).filter(Boolean);
  ok(used.every(k => k in DICT.pt), `todas as ${used.length} chaves do HTML existem (${used.filter(k => !(k in DICT.pt))})`);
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
  for (const k of ['type', 'pal', 'sym', 'sw', 'fill', 'seed']) d.querySelector(`[data-lock="${k}"]`).click();
  const A = read(); key(' '); await sleep(40);
  ok(eq(read(), A) && $('tb-status').textContent === DICT.pt['st.allLocked'], 'tudo travado: nada muda e o status avisa');
  key('r'); await sleep(40); ok(read().seed !== A.seed, 'R troca o seed mesmo travado');
  for (const b of d.querySelectorAll('[data-lock].on')) b.click();
  const s1 = art(), sl = $('s-sw'); sl.value = sl.value > 18 ? 5 : 30; sl.dispatchEvent(new w.Event('input', { bubbles: true })); await sleep(220);
  ok(art() !== s1, 'arrastar um slider redesenha');
  const s2 = art(); d.querySelector(`.stile:not(.active)`).click(); await sleep(60);
  ok(art() !== s2, 'clicar num estilo redesenha na hora');
  const v = w.document.getElementById('vt2').title.match(/(\d+)\D+(\d+)\D+(\d+)$/); $('vt2').click(); await sleep(60);
  const r = read(); ok(v && r.comp === +v[1] && r.sym === +v[2] && r.seed === +v[3], 'clicar numa miniatura adota os valores dela');
  const T = read(); $('tv-ta').dispatchEvent(new w.KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true })); await sleep(30);
  ok(eq(read(), T), 'Espaco dentro do campo de texto nao sorteia');
});

await group('Historico com canvas', async () => {
  await a.size(400, 400); w.setRatio(16, 9); await sleep(40);
  ok(read().w === 400 && read().h === 225, '16:9 aplica 400x225');
  w.undo(); await sleep(40);
  ok(read().h === 400 && $('main-svg').getAttribute('viewBox') === '0 0 400 400' && /400 × 400/.test($('dim-tag').textContent), 'desfazer volta o canvas, o desenho e o rotulo do tamanho');
  w.redo(); await sleep(40); ok(read().h === 225, 'refazer reaplica o canvas');
  await a.size('', 99999); ok(read().w === 400 && read().h === 3000, 'tamanho vazio volta ao atual; acima do teto vira 3000');
  await a.size(400, 400);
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
});

// ── Idioma (DEC-029) ────────────────────────────────────────────────────────
await group('Idioma', async () => {
  ok(d.documentElement.lang === 'pt-BR' && d.querySelector('[data-style="baroque"] .stile-name').textContent === 'Barroco', 'primeira visita: portugues');
  w.selectStyle('artdeco'); w.selectType('frame'); await sleep(40);
  const before = art(), node = $('main-svg'), st = read(), undo = $('btn-undo').disabled;
  d.querySelector('[data-lang="en"]').click();
  ok($('main-svg') === node && art() === before && eq(read(), st) && $('btn-undo').disabled === undo, 'trocar o idioma nao redesenha nem mexe nos ajustes');
  ok(d.documentElement.lang === 'en' && d.querySelector('[data-type="frame"]').textContent === 'frame' && $('tb-status').textContent === 'Done · Art Deco / frame', 'EN na hora: tipos e a mensagem do status');
  // Nenhum texto ou dica pode continuar em português (nem chave crua aparecer).
  const only = new Set(Object.keys(DICT.pt).filter(k => DICT.pt[k] !== DICT.en[k] && !k.startsWith('lang.')).map(k => DICT.pt[k]));
  const enVals = new Set(Object.values(DICT.en));
  const shown = [...d.body.querySelectorAll('*')].filter(e => e.tagName !== 'SCRIPT').flatMap(e => [e.title, e.placeholder, e.getAttribute('aria-label'), e.children.length ? '' : e.textContent]).filter(Boolean);
  const left = shown.filter(s => (only.has(s) && !enVals.has(s)) || s in DICT.en);
  ok(left.length === 0, `nada sobra em portugues (${left.slice(0, 4)})`);
  ok(w.localStorage.getItem('vf-lang') === 'en', 'a escolha fica lembrada');
  const b = await open('en'); ok(b.d.documentElement.lang === 'en' && b.d.title === DICT.en['app.title'], 'a proxima visita abre no idioma lembrado');
  const c = await open('xx'); ok(c.d.documentElement.lang === 'pt-BR', 'idioma lembrado invalido: abre em portugues');
  a.errors.push(...b.errors, ...c.errors); b.w.close(); c.w.close();
});

await group('Geral', () => {
  // Handler inline que não está em window falha calado (Armadilha 8 do CONTEXT).
  const calls = new Set([...d.querySelectorAll('[onclick]')].map(e => e.getAttribute('onclick').match(/^\w+/)[0]));
  const missing = [...calls].filter(f => typeof w[f] !== 'function');
  ok(missing.length === 0, `as ${calls.size} funcoes dos onclick estao em window (faltam: ${missing})`);
  ok(a.errors.length === 0, `zero erros de JS (${a.errors.slice(0, 2)})`);
});

console.log(`\nui: ${total - failed}/${total} · nao olhado: aparencia, corte na tela, contraste, PNG (o jsdom nao desenha).`);
console.log(failed ? `REPROVADO — ${failed} falha(s)` : 'OK — a interface se comporta como o esperado');
process.exit(failed ? 1 : 0);
