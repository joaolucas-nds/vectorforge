// src/main.js — ponto de entrada do bundle: expõe os handlers do HTML e monta a tela.

import { buildStyleGrid, buildTypeChips, buildPalettes, buildFontChips, buildRep, buildLine,
         paintCanvasSize, selectStyle, selectType, selectPal, selectFont, selectRep, selectLine, setRatio, setMode } from './core/ui.js';
import { doGen, doGenRandom, applyVar, updateInfo, setStatus, refreshStatus, titleVariations } from './core/generate.js';
import { zoom, toggleBg, toggleGrid, toggleDraw, paintBgButton } from './core/view.js';
import { xSVG, xPNG, copySVG, copyLink } from './core/export.js';
import { surprise, newSeed, undo, redo, toggleLock, live, initExplore, paintLocks, paintHistory, focusByKeyboard, locks,
         recordHistory, applySnapshot, commit, shufflePalette, showAsGlyph } from './core/explore.js';
import { initLang, setLang, onLangChange } from './core/i18n.js';
import { initTips } from './core/tips.js';
import { initPanels, flipSection, paintSections } from './core/panels.js';
import { initToast, paintToast, toast } from './core/toast.js';
import { initCompact, selectTab } from './core/compact.js';
import { decode, onLinkPasted } from './core/link.js';
import { initFavs, paintFavs, saveFav, exportFavs } from './core/favs.js';
import { state, ART_REV } from './core/state.js';

// Os handlers onclick="..." inline no HTML (estático e gerado dinamicamente por
// buildStyleGrid/buildTypeChips/buildPalettes/buildFontChips/paintCanvasSize)
// resolvem no escopo global — precisam estar em window explicitamente porque o
// bundle esbuild (IIFE) não vaza declarações de função para o escopo global.
// As escolhas discretas passam por live(): redesenham na hora e entram no histórico (DEC-015).
Object.assign(window, {
  setMode: live(setMode), doGenRandom, selectStyle: live(selectStyle), selectType: live(selectType),
  selectPal: live(selectPal), selectFont: live(selectFont), selectRep: live(selectRep), selectLine: live(selectLine), setRatio: live(setRatio),
  doGen, zoom, toggleBg: () => { toggleBg(); recordHistory(); }, toggleGrid, toggleDraw, xSVG, xPNG, copySVG, copyLink, applyVar,
  shufflePalette, showAsGlyph, saveFav, exportFavs, pickFavFile: () => document.getElementById('fav-file').click(),
  surprise: () => surprise(), newSeed: () => newSeed(), undo, redo, toggleLock, setLang, selectTab,
  toggleSection: id => { flipSection(id); paintSections(locks); },
});

// Trocar o idioma refaz só os textos que o JS monta; a arte e o histórico ficam como estão (DEC-029).
onLangChange(() => {
  buildStyleGrid(); buildTypeChips(); buildPalettes(); buildFontChips(); buildRep(); buildLine(); paintCanvasSize();
  paintLocks(); paintBgButton(); titleVariations(); paintHistory(); updateInfo(); refreshStatus(); paintFavs(); paintToast();
});

// ── Init ────────────────────────────────────────────────────────────────────
initTips(focusByKeyboard);
initToast();
initPanels();
initCompact();
initLang(); // antes de tudo: os build* abaixo já leem o idioma
setStatus('st.ready');
paintBgButton();
buildStyleGrid();
buildTypeChips();
buildPalettes();
buildFontChips();
buildRep();
buildLine();
paintCanvasSize();

/** Diz o que o link não conseguiu cumprir: campo ilegível, ou gerador que mudou desde que ele foi feito. */
function warnLink(d) {
  if (!d || !d.clean) toast('link.bad');
  else if (d.rev !== ART_REV) toast('link.rev');
}
// Desenho no endereço: vira o estado inicial, e portanto a primeira entrada do histórico.
if (location.hash.length > 1) {
  const d = decode(location.hash);
  if (d) applySnapshot(d.s);
  warnLink(d);
}
initExplore();
initFavs(commit, () => state.sketches > 0);
onLinkPasted(d => { if (d) commit(d.s); warnLink(d); });

// Auto-generate on load
setTimeout(() => doGen(), 200);
