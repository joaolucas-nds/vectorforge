// src/core/link.js
// O desenho no endereço (DEC-031): #s=artdeco&t=medallion&c=62&y=50&w=12&f=25&p=0&seed=42&cw=400&ch=400&r=1
// e, só quando fogem do padrão, b (fundo), m (modo), x (texto), ff (fonte), a (arranjo das cópias), l (estilo do traço) e
// z (tremido, 1 a 100). O mesmo formato serve aos favoritos. Nada do endereço entra no desenho sem passar por lista permitida ou faixa numérica.

import { TYPES_BY_STYLE, PALETTES, FONTS, CUSTOM_PAL, ART_REV, SNAP_KEYS, snapshot } from './state.js';
import { REP_FORMAT } from './repeat.js';
import { LINES } from './stroke.js';

/** Endereço público, usado quando a página está aberta do disco (file://). */
const PUBLIC_URL = 'https://joaolucas-nds.github.io/vectorforge/';
const TEXT_MAX = 64;

/** Retrato → texto do endereço (sem o #). */
export function encode(s) {
  const q = new URLSearchParams({
    s: s.style, t: s.type, c: Math.round(s.comp * 100), y: Math.round(s.sym * 100),
    w: Math.round(s.sw * 10), f: Math.round(s.fill * 100), p: s.pal, seed: s.seed, cw: s.w, ch: s.h,
  });
  if (s.bg !== 'palette') q.set('b', s.bg);
  if (s.mode !== 'vector') q.set('m', s.mode);
  if (s.text.trim()) q.set('x', s.text);
  if (s.font !== 'serif') q.set('ff', s.font);
  if (s.rep !== 'none') q.set('a', s.rep);
  if (s.line !== 'solid') q.set('l', s.line);
  if (s.wob > 0) q.set('z', Math.round(s.wob * 100));
  q.set('r', ART_REV);
  return q.toString();
}

/**
 * Texto do endereço → retrato. Campo ausente ou inválido cai no padrão, e `clean` diz se algum caiu.
 * @param {string} hash - com ou sem o #
 * @returns {{s: object, rev: number, clean: boolean}|null} null se não descreve um desenho
 */
export function decode(hash) {
  const q = new URLSearchParams(String(hash).replace(/^#/, ''));
  const style = q.get('s');
  if (!Object.hasOwn(TYPES_BY_STYLE, style ?? '')) return null;
  let clean = true;
  const bad = v => { clean = false; return v; };
  const int = (k, min, max, dflt) => {
    const v = q.get(k);
    return v !== null && /^\d{1,4}$/.test(v) && +v >= min && +v <= max ? +v : bad(dflt);
  };
  /** Opcional: ausência é o padrão, sem reclamar. */
  const pick = (k, list, dflt) => { const v = q.get(k); return v === null ? dflt : list.includes(v) ? v : bad(dflt); };
  const types = TYPES_BY_STYLE[style], p = q.get('p') ?? '';
  // eslint-disable-next-line no-control-regex
  const text = (q.get('x') ?? '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '');
  const s = {
    style, type: types.includes(q.get('t')) ? q.get('t') : bad(types[0]),
    comp: int('c', 0, 100, 55) / 100, sym: int('y', 0, 100, 50) / 100,
    sw: int('w', 2, 36, 12) / 10, fill: int('f', 0, 100, 0) / 100,
    pal: CUSTOM_PAL.test(p) ? p : int('p', 0, PALETTES.length - 1, 0),
    seed: int('seed', 1, 999, 42), w: int('cw', 50, 3000, 400), h: int('ch', 50, 3000, 400),
    bg: pick('b', ['white', 'dark'], 'palette'), mode: pick('m', ['pixel'], 'vector'),
    text: [...text].slice(0, TEXT_MAX).join(''), font: pick('ff', FONTS, 'serif'),
    rep: REP_FORMAT.test(q.get('a') ?? 'none') ? q.get('a') ?? 'none' : bad('none'),
    line: pick('l', LINES, 'solid'), wob: q.has('z') ? int('z', 0, 100, 0) / 100 : 0,
  };
  const rev = +q.get('r');
  return { s: Object.fromEntries(SNAP_KEYS.map(k => [k, s[k]])), rev: Number.isInteger(rev) && rev > 0 ? rev : ART_REV, clean };
}

/** Endereço completo do desenho atual, para mandar a alguém. */
export function shareUrl() {
  const base = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : PUBLIC_URL;
  return base + '#' + encode(snapshot());
}

// O endereço como esta página o conhece. Diferente disto = alguém acabou de colar outro link.
let known = typeof location === 'undefined' ? '' : location.hash;
let timer = null;
/**
 * Mantém o endereço igual ao desenho, sem criar entradas no «voltar» do navegador. Espera a rajada
 * acabar: o Safari recusa mais de 100 trocas em 30 s.
 */
export function syncAddress() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    // Link colado cujo hashchange ainda não chegou: gravar agora o apagaria antes de ser lido.
    if (location.hash !== known) return;
    try { history.replaceState(null, '', '#' + encode(snapshot())); } catch (e) { /* recusado: só o endereço fica atrasado */ }
    known = location.hash;
  }, 250);
}

/** Chama fn(resultado de decode) quando alguém cola outro link nesta mesma aba. */
export function onLinkPasted(fn) {
  window.addEventListener('hashchange', () => {
    if (location.hash === known) return;
    known = location.hash;
    fn(decode(known));
    syncAddress(); // link ilegível: o endereço volta a descrever o desenho que está na tela
  });
}
