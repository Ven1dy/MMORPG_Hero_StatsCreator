/**
 * Запуск планировщика.
 */
import { $ } from '../core/dom.js';
import { onFirstShow } from '../core/tabs.js';
import { readJson } from '../core/storage.js';
import { PROFESSIONS } from './data/professions.js';
import { QUALITY } from './data/quality.js';
import { bindPlanner } from './events.js';
import { loadItemScene } from './features/hero/item-scene.js';
import { gapTip, lootTip } from './features/simulator/item-facts.js';
import { masterByLink } from './features/upgrade/actions.js';
import { drawMap } from './features/road/map/view.js';
import { renderAll } from './render.js';
import { emptyCraftFields, fixCrafts, fixSlots } from './rules/old-saves.js';
import { mountPlanner } from './shell.js';
import { addSlotExamples, seedItems } from './starter-items.js';
import { STORAGE_KEY, freshState, replaceState, state } from './state.js';
import { tipViews } from '../items/tip.js';
import { mixColor } from './ui/color.js';
import { applyMaterials } from './ui/materials/apply.js';

/* Градиенты камней качества */
export function renderGradients() {
  $('gd').innerHTML = QUALITY.map(
    (q, i) => `<linearGradient id="t${i}" x2=".8" y2="1">
        <stop stop-color="${mixColor(q.c, '#ffffff', 0.85)}"/>
        <stop offset=".5" stop-color="${mixColor(q.c, '#ffffff', 0.15)}"/>
        <stop offset="1" stop-color="${mixColor(q.c, '#000000', 0.35)}"/>
      </linearGradient>`,
  ).join('');
}

/* Сохранение прошлых версий приводится к нынешнему виду */
export function loadState() {
  const s = readJson(STORAGE_KEY);
  if (!(s && s.prof && s.prof.length === PROFESSIONS.length)) {
    seedItems();
    return;
  }
  const f = freshState();
  replaceState({ ...f, ...emptyCraftFields(), ...s, res: { ...f.res, ...s.res } });
  fixCrafts(s);
  fixSlots();
  addSlotExamples();
}

/* Первый показ планировщика: разделы, их фоны и 3D-предмет */
function openPlanner() {
  masterByLink();
  renderAll();
  new ResizeObserver(() => drawMap()).observe($('map').parentElement);
  /* тяжелое - после первой отрисовки */
  setTimeout(loadItemScene, 30);
}

export function startPlanner() {
  mountPlanner();
  bindPlanner();
  tipViews.loot = lootTip;
  tipViews.gap = gapTip;
  loadState();
  renderGradients();
  applyMaterials();
  onFirstShow('planner', openPlanner);
}
