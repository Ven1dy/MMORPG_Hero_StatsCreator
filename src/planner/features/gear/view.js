/**
 * Раздел «Персонаж и слоты»: 21 слот вокруг героя и пять особых.
 */
import { $ } from '../../../core/dom.js';
import { ITEMS } from '../../data/items.js';
import { SPECIAL_FAMILIES, ghostIcon, slotName } from '../../data/slots.js';
import { slotInfo } from './slot-info.js';
import { state } from '../../state.js';
import { renderDoll } from '../../ui/doll.js';
import { artIcon, cellLook, itemIcon } from '../../ui/icon.js';

/* Кнопка одного слота */
export const slotCell = k => {
  const w = state.worn[k],
    n = slotName(k);
  return `<button class="gs" data-gs="${k}" aria-pressed="${k === state.gs}" aria-label="${n}: ${w ? w.n : 'пусто'}">${w ? `<span ${cellLook(w.q)}>${itemIcon(ITEMS[w.t], w.q)}<small>${w.l}</small></span>` : `<span class="slot gh">${artIcon(ghostIcon(k))}</span>`}${n}</button>`;
};

/* Весь раздел «Персонаж и слоты» */
export function renderGear() {
  renderDoll('gear', slotCell);
  $('fams').innerHTML = SPECIAL_FAMILIES.map(slotCell).join('');
  $('gd1').innerHTML = slotInfo(state.gs);
}
