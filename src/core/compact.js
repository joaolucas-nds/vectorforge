// src/core/compact.js
// Tela compacta (DEC-032): celular em pé ou deitado e janela estreita. O CSS faz o layout; aqui fica
// só o que ele não alcança: a aba escolhida, o seletor Vetor/Pixel art e saber se a tela é compacta.

/** A mesma condição do bloco «Tela compacta» do main.css — `npm run ui` confere que não divergem. */
export const COMPACT = '(max-width: 860px), (max-width: 1000px) and (max-height: 500px)';
const query = typeof matchMedia === 'function' ? matchMedia(COMPACT) : null; // o jsdom não tem matchMedia

/** A tela é compacta agora? */
export const isCompact = () => !!query?.matches;

/** Mostra uma das abas: style, shape, color ou export. */
export function selectTab(id) {
  document.querySelector('.app').dataset.tab = id;
  document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === id ? 'true' : 'false'));
  document.querySelectorAll('.panel').forEach(p => { p.scrollTop = 0; });
}

/** Vetor/Pixel art mora na barra do desenho; na tela compacta ela dá lugar ao canvas, e ele vai para a aba Estilo. */
function placeMode() {
  document.querySelector(isCompact() ? '#sec-style' : '.work-bar').append(document.getElementById('mode-seg'));
}

/** Liga as abas e acompanha a troca entre tela compacta e larga. */
export function initCompact() {
  placeMode();
  query?.addEventListener('change', placeMode);
}
