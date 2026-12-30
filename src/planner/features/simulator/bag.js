/**
 * Сумка, ресурсы и надетые вещи.
 */
import { $ } from '../../../core/dom.js';
import { ITEMS } from '../../data/items.js';
import { QUALITY } from '../../data/quality.js';
import { RESOURCES } from '../../data/resources.js';
import { SLOTS, ghostIcon, slotName } from '../../data/slots.js';
import { newItems } from './loot.js';
import { itemPower } from '../../rules/power.js';
import { state } from '../../state.js';
import { heroFigure } from '../../ui/hero-figure/view.js';
import { itemIcon } from '../../ui/icon.js';

export const renderBag = () => {
  $('bagn').textContent = `${state.bag.length} из 30`;
  $('res').innerHTML = RESOURCES.map(
    r => `<div><i class="ra ra-${r[2]}"></i><b>${state.res[r[0]]}</b>${r[1]}</div>`,
  ).join('');
  $('bag').innerHTML = Array.from({ length: 30 }, (_, i) => {
    const it = state.bag[i];
    return it
      ? `<button class="slot it${it.q > 5 ? ' hi' : ''}${it.id === state.sel ? ' sel' : ''}${newItems.has(it.id) ? ' new' : ''}" style="--c:${QUALITY[it.q].c}" data-it="${it.id}" aria-label="${it.n}, ${QUALITY[it.q].n}, ${it.l} уровень">${itemIcon(ITEMS[it.t])}<small>${it.l}</small></button>`
      : '<div class="slot"></div>';
  }).join('');
};

export const renderWorn = () => {
  $('worn').innerHTML =
    SLOTS.slice(0, 21)
      .map(k => {
        const w = state.worn[k];
        return w
          ? `<button class="slot it${w.q > 5 ? ' hi' : ''}${w.id === state.sel ? ' sel' : ''}" style="--c:${QUALITY[w.q].c}" data-it="${w.id}" title="${slotName(k)}: ${w.n}" aria-label="${slotName(k)}: ${w.n}">${itemIcon(ITEMS[w.t])}<small>${w.l}</small></button>`
          : `<div class="slot gh" title="${slotName(k)}">
              <img class="pi" src="img/planner/s-${ghostIcon(k)}.webp" alt="${slotName(k)}, пусто">
            </div>`;
      })
      .join('') + '<a class="btn" href="#gear">Все 57 слотов</a>';
  $('pw').textContent = Object.values(state.worn).reduce((a, x) => a + (x ? itemPower(x) : 0), 0);
};

export function renderDoll() {
  $('doll').innerHTML = heroFigure();
}
