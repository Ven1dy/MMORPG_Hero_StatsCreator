/**
 * Общий обработчик кнопок. Кнопка записывается как data-имя="значение",
 * а само действие лежит в actions.js своего раздела.
 */
import { $ } from '../core/dom.js';
import { gearActions } from './features/gear/actions.js';
import { heroActions } from './features/hero/actions.js';
import { professionActions } from './features/professions/actions.js';
import { questionActions } from './features/questions/actions.js';
import { bindQuestions } from './features/questions/events.js';
import { bindRoad } from './features/road/events.js';
import { simulatorActions } from './features/simulator/actions.js';
import { bindSimulator } from './features/simulator/events.js';
import { newItems } from './features/simulator/loot.js';
import { sourceActions } from './features/sources/actions.js';
import { upgradeActions } from './features/upgrade/actions.js';
import { renderAll } from './render.js';

export const ACTIONS = {
  ...heroActions,
  ...sourceActions,
  ...simulatorActions,
  ...gearActions,
  ...upgradeActions,
  ...professionActions,
  ...questionActions,
};

export const SELECTOR = Object.keys(ACTIONS)
  .map(k => `[data-${k}]`)
  .join();

export function onPlannerClick(e) {
  const b = e.target.closest(SELECTOR);
  if (!b || b.disabled) return;
  /* фокус после перерисовки возвращается на ту же кнопку */
  const [key, v] = Object.entries(b.dataset)[0],
    sel = `[data-${key}="${v}"]`,
    host = b.parentElement.closest('[id]')?.id;
  if (ACTIONS[key](v) === false) return;
  if (key !== 'go') newItems.clear();
  renderAll();
  const f = (host && $(host)?.querySelector(sel)) || document.querySelector(sel);
  if (f && document.activeElement !== f) f.focus({ preventScroll: true });
}

/* Узлы колеса - не настоящие кнопки, Enter и пробел нажимают их вручную */
export function onPlannerKey(e) {
  const g = e.target.closest?.('g[role=button]');
  if (g && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    g.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  }
}

export function bindPlanner() {
  document.addEventListener('click', onPlannerClick);
  document.addEventListener('keydown', onPlannerKey);
  bindRoad();
  bindSimulator();
  bindQuestions();
}
