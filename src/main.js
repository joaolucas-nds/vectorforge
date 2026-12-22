// src/main.js — ponto de entrada do bundle: expõe os handlers do HTML e monta a tela.

import { buildStyleGrid, buildTypeChips, buildPalettes, buildFontChips,
         paintCanvasSize, selectStyle, selectType, selectPal, selectFont, setRatio, setMode } from './core/ui.js';
import { doGen, doGenRandom, applyVar, updateInfo, setStatus, refreshStatus, titleVariations } from './core/generate.js';
import { zoom, toggleBg, toggleGrid, toggleDraw, paintBgButton } from './core/view.js';
import { xSVG, xPNG, copySVG } from './core/export.js';
import { surprise, newSeed, undo, redo, toggleLock, live, initExplore, paintLocks, paintHistory, focusByKeyboard, locks } from './core/explore.js';
import { initLang, setLang, onLangChange } from './core/i18n.js';
import { initTips } from './core/tips.js';
import { initPanels, flipSection, paintSections } from './core/panels.js';

// Os handlers onclick="..." inline no HTML (estático e gerado dinamicamente por
// buildStyleGrid/buildTypeChips/buildPalettes/buildFontChips/paintCanvasSize)
// resolvem no escopo global — precisam estar em window explicitamente porque o
// bundle esbuild (IIFE) não vaza declarações de função para o escopo global.
// As escolhas discretas passam por live(): redesenham na hora e entram no histórico (DEC-015).
Object.assign(window, {
  setMode: live(setMode), doGenRandom, selectStyle: live(selectStyle), selectType: live(selectType),
  selectPal: live(selectPal), selectFont: live(selectFont), setRatio: live(setRatio),
  doGen, zoom, toggleBg, toggleGrid, toggleDraw, xSVG, xPNG, copySVG, applyVar,
  surprise: () => surprise(), newSeed: () => newSeed(), undo, redo, toggleLock, setLang,
  toggleSection: id => { flipSection(id); paintSections(locks); },
});

// Trocar o idioma refaz só os textos que o JS monta; a arte e o histórico ficam como estão (DEC-029).
onLangChange(() => {
  buildStyleGrid(); buildTypeChips(); buildPalettes(); buildFontChips(); paintCanvasSize();
  paintLocks(); paintBgButton(); titleVariations(); paintHistory(); updateInfo(); refreshStatus();
});

// ── Init ────────────────────────────────────────────────────────────────────
initTips(focusByKeyboard);
initPanels();
initLang(); // antes de tudo: os build* abaixo já leem o idioma
setStatus('st.ready');
paintBgButton();
buildStyleGrid();
buildTypeChips();
buildPalettes();
buildFontChips();
paintCanvasSize();
initExplore();

// Auto-generate on load
setTimeout(() => doGen(), 200);
