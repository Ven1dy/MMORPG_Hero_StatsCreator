/**
 * Сумка, ресурсы и надетые вещи.
 */
import { $ } from '../../../core/dom.js';
import { ITEMS } from '../../data/items.js';
import { QUALITY } from '../../data/quality.js';
import { RESOURCES } from '../../data/resources.js';
import { SPECIAL_FAMILIES, ghostIcon, slotName } from '../../data/slots.js';
import { newItems } from './loot.js';
import { chosenSlot } from './slot-card.js';
import { findItem, placeItem } from '../../rules/equip.js';
import { itemPower } from '../../rules/power.js';
import { state } from '../../state.js';
import { renderDoll } from '../../ui/doll.js';
import { artIcon, cellLook, itemIcon } from '../../ui/icon.js';

export const renderBag = () => {
  $('bagn').textContent = `${state.bag.length} из 30`;
  $('res').innerHTML = RESOURCES.map(
    r => `<div><i class="ra ra-${r[2]}"></i><b>${state.res[r[0]]}</b><span>${r[1]}</span></div>`,
  ).join('');
  $('bag').innerHTML = Array.from({ length: Math.max(30, state.bag.length) }, (_, i) => {
    const it = state.bag[i];
    return it
      ? `<button ${cellLook(it.q, (it.id === state.sel ? ' sel' : '') + (newItems.has(it.id) ? ' new' : ''))} data-it="${it.id}" aria-label="${it.n}, ${QUALITY[it.q].n}, ${it.l} уровень">${itemIcon(ITEMS[it.t], it.q)}<small>${it.l}</small></button>`
      : '<div class="slot"></div>';
  }).join('');
};

/* Слот, куда встанет выбранная вещь из сумки */
const goalSlot = () => {
  const it = findItem(state.sel);
  return it && state.bag.includes(it) ? placeItem(it).k : null;
};

/* Ячейка надетой вещи или пустого слота */
const wornCell = k => {
  const w = state.worn[k],
    goal = k === goalSlot() ? ' goal' : '';
  return w
    ? `<button ${cellLook(w.q, w.id === state.sel ? ' sel' : goal)} data-it="${w.id}" title="${slotName(k)}: ${w.n}" aria-label="${slotName(k)}: ${w.n}">${itemIcon(ITEMS[w.t], w.q)}<small>${w.l}</small></button>`
    : `<button class="slot gh${k === chosenSlot() ? ' sel' : goal}" data-gs="${k}" title="${slotName(k)}: пусто" aria-label="${slotName(k)}: пусто" aria-pressed="${k === chosenSlot()}">${artIcon(ghostIcon(k))}</button>`;
};

export const renderWorn = () => {
  renderDoll(wornCell);
  $('fams').innerHTML = SPECIAL_FAMILIES.map(wornCell).join('');
  $('pw').textContent = Object.values(state.worn).reduce((a, x) => a + (x ? itemPower(x) : 0), 0);
};
