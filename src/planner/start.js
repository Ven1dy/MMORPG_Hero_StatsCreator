/**
 * Запуск планировщика.
 */
import { $ } from '../core/dom.js';
import { onFirstShow } from '../core/tabs.js';
import { readJson } from '../core/storage.js';
import { PROFESSIONS, TOTAL_POINTS } from './data/professions.js';
import { QUALITY } from './data/quality.js';
import { SLOTS } from './data/slots.js';
import { bindPlanner } from './events.js';
import { loadItemScene } from './features/hero/item-scene.js';
import { readGlyphs } from './features/professions/glyphs.js';
import { renderProfessions } from './features/professions/view.js';
import { drawMap } from './features/road/map/view.js';
import { renderAll } from './render.js';
import { refreshNames } from './rules/names.js';
import { pointsUsed } from './rules/professions.js';
import { mountPlanner } from './shell.js';
import { addSlotExamples, seedItems } from './starter-items.js';
import { STORAGE_KEY, freshState, replaceState, state } from './state.js';
import { mixColor } from './ui/color.js';
import { applyMaterials, applyPlannerMaterials } from './ui/materials/apply.js';

/* Градиенты камней качества и профессий */
export function renderGradients() {
  $('gd').innerHTML =
    QUALITY.map(
      (q, i) => `<linearGradient id="t${i}" x2=".8" y2="1">
          <stop stop-color="${mixColor(q.c, '#ffffff', 0.85)}"/>
          <stop offset=".5" stop-color="${mixColor(q.c, '#ffffff', 0.15)}"/>
          <stop offset="1" stop-color="${mixColor(q.c, '#000000', 0.35)}"/>
        </linearGradient>`,
    ).join('') +
    PROFESSIONS.map(
      (p, i) => `<radialGradient id="p${i}" cx=".36" cy=".28" r=".8">
          <stop stop-color="${mixColor(p.c, '#ffffff', 0.75)}"/>
          <stop offset=".45" stop-color="${p.c}"/>
          <stop offset="1" stop-color="${mixColor(p.c, '#000000', 0.5)}"/>
        </radialGradient>`,
    ).join('');
}

/* рваный край пергамента */
export function tornEdge() {
  const n = 70,
    j = () => (Math.random() * 6).toFixed(1),
    e = [];
  for (let i = 0; i <= n; i++) e.push(`${(i / n) * 100}% ${j()}px`);
  for (let i = 1; i < n; i++) e.push(`calc(100% - ${j()}px) ${(i / n) * 100}%`);
  for (let i = n; i >= 0; i--) e.push(`${(i / n) * 100}% calc(100% - ${j()}px)`);
  for (let i = n - 1; i; i--) e.push(`${j()}px ${(i / n) * 100}%`);
  document.querySelector('.sheet').style.clipPath = `polygon(${e.join()})`;
}

/* Сохранение прошлых версий приводится к нынешнему виду */
export function loadState() {
  const s = readJson(STORAGE_KEY);
  if (!(s && s.prof && s.prof.length === PROFESSIONS.length)) {
    seedItems();
    return;
  }
  const f = freshState();
  replaceState({ ...f, ...s, res: { ...f.res, ...s.res } });
  /* сохранение со старым бюджетом: лишние капы снимаются с последних профессий */
  for (let i = state.prof.length - 1; i >= 0 && pointsUsed() > TOTAL_POINTS; i--)
    while (state.prof[i].cap > 10 && pointsUsed() > TOTAL_POINTS) {
      state.prof[i].cap -= 10;
      state.prof[i].lv = Math.min(state.prof[i].lv, state.prof[i].cap);
    }
  for (const [a, b] of [
    ['ring', 'ring1'],
    ['ear', 'ear1'],
  ])
    if (state.worn[a]) {
      state.worn[b] ??= state.worn[a];
      delete state.worn[a];
    }
  if (!SLOTS.includes(state.gs)) state.gs = 'wings';
  addSlotExamples();
}

/* Первый показ планировщика: разделы, их фоны и 3D-предмет */
function openPlanner() {
  tornEdge();
  readGlyphs();
  renderAll();
  /* Значки профессий берутся из шрифта, а он мог еще не загрузиться */
  document.fonts.ready.then(() => {
    readGlyphs();
    renderProfessions();
  });
  new ResizeObserver(() => drawMap()).observe($('map').parentElement);
  /* тяжелое - после первой отрисовки */
  setTimeout(() => {
    applyPlannerMaterials();
    loadItemScene();
  }, 30);
}

export function startPlanner() {
  mountPlanner();
  bindPlanner();
  loadState();
  renderGradients();
  refreshNames();
  applyMaterials();
  onFirstShow('planner', openPlanner);
}
