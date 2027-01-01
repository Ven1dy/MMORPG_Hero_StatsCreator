/**
 * Раздел «Профессии»: выбор ремесла, 3D-мастерская, путь, шедевр, итог, дерево, обработка и бюджет очков.
 */
import { $ } from '../../../core/dom.js';
import { CAP_COST, CRAFTS, TOTAL_POINTS } from '../../data/professions.js';
import { craftCard } from './card.js';
import { refreshNodeTip } from './node-tip.js';
import { PRESETS } from './presets.js';
import { summaryPanel } from './summary.js';
import { craftTabs } from './tabs.js';
import { craftTree } from './tree.js';
import { workshopPanel } from './mechanics.js';
import { renderWorkshop } from './workshop.js';
import { pointsSpent, pointsUsed } from '../../rules/professions.js';
import { state } from '../../state.js';

/* Полоса бюджета очков и готовые наборы */
export const renderBudget = left => {
  $('ptsl').textContent = `Свободно ${left} из ${TOTAL_POINTS}`;
  $('ptsn').textContent = `Уровни 20, 30, 40, 50: ${CAP_COST.join(', ')} очков`;
  $('budget').innerHTML = CRAFTS.map((p, i) => {
    const v = pointsSpent(state.prof[i]);
    return v
      ? `<span style="width:${(v / TOTAL_POINTS) * 100}%;background-color:${p.c}" title="${p.n}: ${v}">${v}</span>`
      : '';
  }).join('');
  $('presets').innerHTML = PRESETS.map((p, i) => `<button class="btn" data-pre="${i}">${p.n}</button>`).join('');
};

/* Весь раздел «Профессии» */
export function renderProfessions() {
  /* в старых сохранениях могла быть выбрана отложенная профессия */
  if (!CRAFTS[state.ps]) state.ps = 0;
  const left = TOTAL_POINTS - pointsUsed();
  $('prof').style.setProperty('--craft', CRAFTS[state.ps].c);
  $('pftabs').innerHTML = craftTabs();
  $('pftree').innerHTML = craftTree();
  $('pcard').innerHTML = craftCard();
  $('pfsum').innerHTML = summaryPanel();
  $('pfshop').innerHTML = workshopPanel();
  renderWorkshop();
  renderBudget(left);
  refreshNodeTip();
}
