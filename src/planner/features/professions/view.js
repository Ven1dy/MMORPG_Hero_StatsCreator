/**
 * Раздел «Колесо профессий»: очки, бюджет, кнопки.
 */
import { $ } from '../../../core/dom.js';
import { CAP_COST, PROFESSIONS, TOTAL_POINTS } from '../../data/professions.js';
import { renderProfessionCard } from './card.js';
import { wheelDisk } from './wheel-disk.js';
import { professionSpoke, wheelHub } from './wheel.js';
import { trimBranches } from '../../rules/branches.js';
import { pointsSpent, pointsUsed } from '../../rules/professions.js';
import { state } from '../../state.js';

export const renderChips = () => {
  $('chips').innerHTML = PROFESSIONS.map(
    (p, i) =>
      `<button data-prof="${i}" style="--c:${p.c}" aria-pressed="${i === state.ps}"><i class="ra ra-${p.i}"></i>${p.n}<b>${state.prof[i].lv}</b></button>`,
  ).join('');
};

/* Полоса бюджета очков и готовые наборы */
export const renderBudget = left => {
  $('ptsl').textContent = `Свободно ${left} из ${TOTAL_POINTS}`;
  $('ptsn').textContent = `Кап 20, 30, 40, 50: ${CAP_COST.join(', ')} очков`;
  $('budget').innerHTML = state.prof
    .map((p, i) => {
      const v = pointsSpent(p);
      return v
        ? `<span style="width:${(v / TOTAL_POINTS) * 100}%;background-color:${PROFESSIONS[i].c}" title="${PROFESSIONS[i].n}: ${v}">${v}</span>`
        : '';
    })
    .join('');
  $('presets').innerHTML = ['Мастер одного ремесла', 'Два ремесла до 40', 'Всего понемногу', 'Сбросить']
    .map((t, i) => `<button class="btn" data-pre="${i}">${t}</button>`)
    .join('');
};

export let diskDrawn = 0;

/* Весь раздел «Колесо профессий» */
export function renderProfessions() {
  trimBranches();
  const cx = 430,
    cy = 400,
    sm = innerWidth <= 700,
    w0 = $('wheel'),
    left = TOTAL_POINTS - pointsUsed();
  w0.setAttribute('viewBox', sm ? '62 32 736 736' : '20 8 820 792');
  if (!diskDrawn) {
    diskDrawn = 1;
    w0.innerHTML = `<g>${wheelDisk(cx, cy)}</g><g id="whd"></g>`;
  }
  renderChips();
  $('whd').innerHTML =
    PROFESSIONS.map((p, i) => professionSpoke(p, i, cx, cy, sm)).join('') + wheelHub(cx, cy, left);
  renderBudget(left);
  renderProfessionCard(left);
}
