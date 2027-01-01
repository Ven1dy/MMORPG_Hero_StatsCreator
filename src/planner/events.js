/**
 * Общий обработчик кнопок. Кнопка записывается как data-имя="значение",
 * а само действие лежит в actions.js своего раздела.
 */
import { $ } from '../core/dom.js';
import { heroActions } from './features/hero/actions.js';
import { professionActions } from './features/professions/actions.js';
import { bindNodeTip } from './features/professions/node-tip.js';
import { bindRoad } from './features/road/events.js';
import { simulatorActions } from './features/simulator/actions.js';
import { bindSimulator } from './features/simulator/events.js';
import { newItems } from './features/simulator/loot.js';
import { slotActions } from './features/simulator/slot-actions.js';
import { sourceActions } from './features/sources/actions.js';
import { masterByLink, upgradeActions } from './features/upgrade/actions.js';
import { renderAll } from './render.js';

export const ACTIONS = {
  ...heroActions,
  ...sourceActions,
  ...simulatorActions,
  ...slotActions,
  ...upgradeActions,
  ...professionActions,
};

export const SELECTOR = Object.keys(ACTIONS)
  .map(k => `[data-${k}]`)
  .join();

/* Действие кнопки: [имя, значение]. Кроме него на кнопке могут быть атрибуты для стилей */
export const actionOf = dataset => Object.entries(dataset).find(([key]) => key in ACTIONS);

export function onPlannerClick(e) {
  const b = e.target.closest(SELECTOR);
  if (!b || b.disabled) return;
  /* фокус после перерисовки возвращается на ту же кнопку */
  const [key, v] = actionOf(b.dataset),
    sel = `[data-${key}="${v}"]`,
    host = b.parentElement.closest('[id]')?.id;
  if (ACTIONS[key](v) === false) return;
  if (key !== 'go') newItems.clear();
  renderAll();
  const f = (host && $(host)?.querySelector(sel)) || document.querySelector(sel);
  if (f && document.activeElement !== f) f.focus({ preventScroll: true });
}

export function bindPlanner() {
  document.addEventListener('click', onPlannerClick);
  bindRoad();
  bindSimulator();
  bindNodeTip();
  addEventListener('hashchange', () => {
    if (location.hash !== '#up') return;
    masterByLink();
    renderAll();
  });
}
