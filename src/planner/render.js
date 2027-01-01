/**
 * Перерисовка всех разделов.
 */
import { renderHero } from './features/hero/view.js';
import { renderProfessions } from './features/professions/view.js';
import { renderRoad } from './features/road/view.js';
import { renderSimulator } from './features/simulator/view.js';
import { renderSources } from './features/sources/view.js';
import { renderUpgrade } from './features/upgrade/view.js';
import { refreshTips } from '../items/tip.js';
import { trimBranches } from './rules/branches.js';
import { saveState } from './state.js';

/* Перерисовать все разделы и сохранить */
export function renderAll() {
  trimBranches();
  renderHero();
  renderSources();
  renderRoad();
  renderSimulator();
  renderUpgrade();
  renderProfessions();
  refreshTips();
  saveState();
}
