// src/core/toast.js
// Aviso visível sobre o desenho, com uma ação opcional ao lado (DEC-031). Um por vez: o novo toma o
// lugar do anterior. O que é rotina (SVG exportado, gerando…) continua na barra do desenho.

import { t } from './i18n.js';

let box, timer = null, now = null;

/** Mostra um aviso pela chave do dicionário. */
export function toast(key, { vars = {}, action = null, onAction = null } = {}) {
  now = { key, vars, action, onAction };
  paintToast();
  box.hidden = false;
  arm();
}
/** Fecha sozinho; com botão, dá mais tempo. Mouse ou foco em cima segura o aviso. */
function arm() { clearTimeout(timer); timer = setTimeout(hideToast, now?.action ? 10000 : 6000); }

/** Fecha o aviso. */
export function hideToast() {
  clearTimeout(timer);
  now = null;
  box.hidden = true;
  for (const el of box.children) el.textContent = '';
}

/** Reescreve o aviso aberto (o idioma pode ter mudado). */
export function paintToast() {
  if (!now) return;
  const vars = Object.fromEntries(Object.entries(now.vars).map(([k, v]) => [k, typeof v === 'function' ? v() : v]));
  box.querySelector('span').textContent = t(now.key, vars);
  const b = box.querySelector('button');
  b.hidden = !now.action;
  b.textContent = now.action ? t(now.action) : '';
}

/** Prepara o aviso; chame uma vez. */
export function initToast() {
  box = document.getElementById('toast');
  box.querySelector('button').addEventListener('click', () => { const fn = now?.onAction; hideToast(); fn?.(); });
  for (const e of ['mouseenter', 'focusin']) box.addEventListener(e, () => clearTimeout(timer));
  for (const e of ['mouseleave', 'focusout']) box.addEventListener(e, () => now && arm());
}
