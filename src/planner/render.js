/**
 * Перерисовка всех разделов.
 */
import { renderDecisions } from './features/decisions/view.js';
import { renderGear } from './features/gear/view.js';
import { renderHero } from './features/hero/view.js';
import { renderProfessions } from './features/professions/view.js';
import { renderQuestions } from './features/questions/view.js';
import { renderRoad } from './features/road/view.js';
import { renderSimulator } from './features/simulator/view.js';
import { renderSources } from './features/sources/view.js';
import { renderUpgrade } from './features/upgrade/view.js';
import { trimBranches } from './rules/branches.js';
import { refreshNames } from './rules/names.js';
import { saveState } from './state.js';

/* Перерисовать все разделы и сохранить */
export function renderAll() {
  refreshNames();
  trimBranches();
  renderHero();
  renderSources();
  renderRoad();
  renderSimulator();
  renderGear();
  renderUpgrade();
  renderProfessions();
  renderDecisions();
  renderQuestions();
  saveState();
}
