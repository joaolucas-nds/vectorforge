// Gerado a partir de vectorforge.html v0.2.0 (F3 esbuild) — corpo das funções preservado 1:1.

import { state } from './state.js';
import { pixelSvg } from '../generators/generic.js';
import { setStatus } from './generate.js';
import { pngScale } from './panels.js';
import { shareUrl } from './link.js';
import { toast } from './toast.js';
import { isCompact } from './compact.js';

/** Arranjo e traço no nome do arquivo, quando fogem do padrão: '-ring-6-dashed-wobble30'. */
const extras = () => (state.rep === 'none' ? '' : '-' + state.rep) + (state.line === 'solid' ? '' : '-' + state.line) + (state.wob > 0 ? '-wobble' + Math.round(state.wob * 100) : '');

/** Diz o resultado na barra do desenho e, na tela compacta, que não a tem, num aviso. */
function say(key, vars) {
  setStatus(key, vars);
  if (isCompact()) toast(key, { vars });
}

/**
 * SVG do desenho, pronto para exportar. O elemento na tela tem largura e altura multiplicadas pelo
 * zoom; o arquivo sai sempre no tamanho do canvas (FIX-006 — antes o SVG mudava com o zoom e o PNG
 * saía cortado). No pixel art, são os pixels da tela.
 */
export function getSVGString() {
  const head = '<?xml version="1.0" encoding="UTF-8"?>\n';
  if (state.mode === 'pixel') return head + pixelSvg();
  const svg = document.getElementById('main-svg');
  if (!svg) return '';
  const clone = svg.cloneNode(true);
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  clone.setAttribute('width', state.w);
  clone.setAttribute('height', state.h);
  return head + clone.outerHTML;
}

/** Baixa o SVG do que está na tela. */
export function xSVG() {
  const str = getSVGString();
  if (!str) return;
  const blob = new Blob([str], { type: 'image/svg+xml' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = state.mode === 'pixel' ? `vectorforge-pixel-${state.seed}.svg` : `vectorforge-${state.style}-${state.type}${extras()}-${state.seed}.svg`;
  a.click();
  say('st.svg');
}

/** Baixa um canvas como PNG; canvas grande demais para o navegador vira aviso, não silêncio. */
function downloadPng(canvas, name, okKey, vars) {
  canvas.toBlob(b => {
    if (!b) { say('st.pngFail'); return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    a.download = name;
    a.click();
    say(okKey, vars);
  });
}

/** Exporta PNG na resolução escolhida: 1×, 2× ou 4× o tamanho do canvas. */
export function xPNG() {
  const n = pngScale();
  const canvas = document.createElement('canvas');
  canvas.width = state.w * n; canvas.height = state.h * n;
  const ctx = canvas.getContext('2d');
  if (!ctx) { say('st.pngFail'); return; }
  // FIX-002: Pixel Art exporta o px-canvas diretamente (não o SVG), sem suavizar os pixels.
  if (state.mode === 'pixel') {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(document.getElementById('px-canvas'), 0, 0, canvas.width, canvas.height);
    downloadPng(canvas, `vectorforge-pixel-${state.seed}.png`, 'st.pngPixel');
    return;
  }
  const str = getSVGString();
  if (!str) return;
  const name = `vectorforge-${state.style}-${state.type}-${state.seed}.png`;
  const url = URL.createObjectURL(new Blob([str], { type: 'image/svg+xml' }));
  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    downloadPng(canvas, name, 'st.png', { n });
  };
  img.src = url;
}
/** Copia o código SVG do que está na tela. */
export function copySVG() {
  const str = getSVGString();
  navigator.clipboard.writeText(str).then(() => say('st.copied'), () => say('st.copyFail'));
}

/** Copia o link que reproduz o desenho atual. Ornamento feito à mão não cabe num link, e o aviso diz. */
export function copyLink() {
  navigator.clipboard.writeText(shareUrl()).then(
    () => toast(state.sketches ? 'link.copiedSketch' : 'link.copied'),
    () => toast('link.copyFail'));
}
