/**
 * Сумка, ресурсы и надетые вещи.
 */
import { $ } from '../../../core/dom.js';
import { ITEMS } from '../../data/items.js';
import { QUALITY } from '../../data/quality.js';
import { RESOURCES } from '../../data/resources.js';
import { ghostIcon, slotName } from '../../data/slots.js';
import { newItems } from './loot.js';
import { itemPower } from '../../rules/power.js';
import { state } from '../../state.js';
import { renderDoll } from '../../ui/doll.js';
import { artIcon, cellLook, itemIcon } from '../../ui/icon.js';

export const renderBag = () => {
  $('bagn').textContent = `${state.bag.length} из 30`;
  $('res').innerHTML = RESOURCES.map(
    r => `<div><i class="ra ra-${r[2]}"></i><b>${state.res[r[0]]}</b>${r[1]}</div>`,
  ).join('');
  $('bag').innerHTML = Array.from({ length: Math.max(30, state.bag.length) }, (_, i) => {
    const it = state.bag[i];
    return it
      ? `<button ${cellLook(it.q, (it.id === state.sel ? ' sel' : '') + (newItems.has(it.id) ? ' new' : ''))} data-it="${it.id}" aria-label="${it.n}, ${QUALITY[it.q].n}, ${it.l} уровень">${itemIcon(ITEMS[it.t], it.q)}<small>${it.l}</small></button>`
      : '<div class="slot"></div>';
  }).join('');
};

/* Ячейка надетой вещи или пустого слота */
const wornCell = k => {
  const w = state.worn[k];
  return w
    ? `<button ${cellLook(w.q, w.id === state.sel ? ' sel' : '')} data-it="${w.id}" title="${slotName(k)}: ${w.n}" aria-label="${slotName(k)}: ${w.n}">${itemIcon(ITEMS[w.t], w.q)}<small>${w.l}</small></button>`
    : `<div class="slot gh" title="${slotName(k)}">${artIcon(ghostIcon(k), 1, slotName(k) + ', пусто')}</div>`;
};

export const renderWorn = () => {
  renderDoll('sim', wornCell);
  $('pw').textContent = Object.values(state.worn).reduce((a, x) => a + (x ? itemPower(x) : 0), 0);
};
