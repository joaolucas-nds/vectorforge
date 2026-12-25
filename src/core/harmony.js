// src/core/harmony.js
// Paleta aleatória com harmonia (DEC-031): uma matiz de base, o acento num intervalo clássico do
// círculo de cores e o fundo claro ou escuro da mesma família. O contraste é conferido, não suposto.

/** HSL (0–360, 0–100, 0–100) → rrggbb. */
function hsl(h, s, l) {
  s /= 100; l /= 100;
  const a = s * Math.min(l, 1 - l);
  const ch = n => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return [0, 8, 4].map(n => Math.round(ch(n) * 255).toString(16).padStart(2, '0')).join('');
}

/** Contraste WCAG entre duas cores rrggbb (1 a 21). */
export function contrast(a, b) {
  const lum = c => {
    const [r, g, bl] = [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const x = lum(a), y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** Intervalos entre a matiz do traço e a do acento: análoga, tríade, complementar dividida, complementar. */
const INTERVALS = [30, -30, 120, -120, 150, -150, 180];
const MIN_TEXT = 4.5; // traço × fundo
const MIN_ACCENT = 2.6; // acento × fundo: precisa aparecer, mas é cor de área, não de linha fina

/**
 * Sorteia uma paleta própria.
 * @param {() => number} [rand]
 * @returns {string} `traço-acento-fundo` (formato de CUSTOM_PAL)
 */
export function randomPalette(rand = Math.random) {
  const between = (a, b) => a + rand() * (b - a);
  const h = rand() * 360, h2 = (h + INTERVALS[Math.floor(rand() * INTERVALS.length)] + 360) % 360;
  const dark = rand() < 0.3;
  const bg = dark ? hsl(h, between(15, 40), between(6, 11)) : hsl(rand() < 0.5 ? h : h2, between(25, 70), between(94, 97));
  // Anda a luminosidade para longe do fundo até o contraste bater; nos extremos ele sempre bate.
  const away = (hue, sat, l, min) => {
    let c = hsl(hue, sat, l);
    while (contrast(c, bg) < min && l > 0 && l < 100) { l += dark ? 2 : -2; c = hsl(hue, sat, Math.max(0, Math.min(100, l))); }
    return c;
  };
  const stroke = dark ? away(h, between(15, 45), between(84, 92), MIN_TEXT) : away(h, between(35, 70), between(12, 22), MIN_TEXT);
  const fill = away(h2, between(45, 75), dark ? between(55, 68) : between(40, 54), MIN_ACCENT);
  return [stroke, fill, bg].join('-');
}
