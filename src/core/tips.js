// src/core/tips.js
// Dica dos controles: um balão só, que aparece ao passar o mouse E quando o foco chega pelo teclado
// (o `title` do navegador só atende o mouse). O texto fica em data-tip; quem escreve é setTip().

let tip, timer = null, owner = null;
let touch = false; // o último toque foi de dedo ou caneta? O navegador simula mouse depois dele, e o balão ficaria preso

/**
 * Define a dica de um elemento e o que o leitor de tela diz: vira o NOME quando o elemento não tem
 * texto próprio (botão só de ícone, campo sem rótulo) e a DESCRIÇÃO quando tem.
 */
export function setTip(el, text) {
  el.dataset.tip = text;
  const forId = el.tagName === 'LABEL' && el.htmlFor;
  if (forId) { document.getElementById(forId)?.setAttribute('aria-description', text); return; }
  const svgText = [...el.querySelectorAll('svg')].map(s => s.textContent).join(''); // letra dentro da miniatura não é nome
  const named = el.textContent.trim() !== svgText.trim() && !['SELECT', 'TEXTAREA', 'DIV', 'ASIDE'].includes(el.tagName);
  el.setAttribute(named ? 'aria-description' : 'aria-label', text);
  if (el === owner && !tip.hidden) tip.textContent = text;
}

/** Quem mostra dica a partir de um alvo de evento. Regiões (div, aside) têm só o nome, sem balão. */
function holder(target) {
  const el = target.closest?.('[data-tip]');
  return el && !['DIV', 'ASIDE'].includes(el.tagName) ? el : null;
}

function show(el, anchor = el) {
  owner = el;
  tip.textContent = el.dataset.tip;
  tip.hidden = false;
  const a = anchor.getBoundingClientRect(), t = tip.getBoundingClientRect(), gap = 8;
  const left = Math.max(gap, Math.min(a.left + a.width / 2 - t.width / 2, innerWidth - t.width - gap));
  const below = a.bottom + gap + t.height <= innerHeight;
  tip.style.left = left + 'px';
  tip.style.top = (below ? a.bottom + gap : Math.max(gap, a.top - gap - t.height)) + 'px';
}
function hide() { clearTimeout(timer); owner = null; tip.hidden = true; }

/** Liga o balão. `byKeyboard` diz se o foco atual chegou pelo teclado. */
export function initTips(byKeyboard) {
  tip = document.getElementById('tip');
  for (const ev of ['pointerdown', 'pointermove']) document.addEventListener(ev, e => { touch = e.pointerType === 'touch' || e.pointerType === 'pen'; }, true);
  document.addEventListener('mouseover', e => {
    const el = holder(e.target);
    if (el === owner) return;
    hide();
    if (el && !touch) timer = setTimeout(() => el.isConnected && show(el), 450);
  });
  document.addEventListener('focusin', e => {
    hide();
    if (!byKeyboard()) return;
    // Campo com rótulo: a dica mora no rótulo, e o balão aparece junto do campo.
    const el = holder(e.target) || (e.target.id && document.querySelector(`label[for="${e.target.id}"][data-tip]`));
    if (el) show(el, e.target);
  });
  document.addEventListener('focusout', hide);
  document.addEventListener('mousedown', hide);
  document.addEventListener('scroll', hide, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
}
