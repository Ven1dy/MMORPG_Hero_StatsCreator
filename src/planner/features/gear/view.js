/**
 * Раздел «Персонаж и слоты»: 21 слот вокруг героя и пять особых.
 */
import { $ } from '../../../core/dom.js';
import { ITEMS } from '../../data/items.js';
import { SPECIAL_FAMILIES, ghostIcon, slotName } from '../../data/slots.js';
import { slotInfo } from './slot-info.js';
import { state } from '../../state.js';
import { showHero } from '../../ui/hero-figure/view.js';
import { artIcon, cellLook, itemIcon } from '../../ui/icon.js';

/* Кнопка одного слота */
export const slotCell = k => {
  const w = state.worn[k],
    n = slotName(k);
  return `<button class="gs" data-gs="${k}" aria-pressed="${k === state.gs}" aria-label="${n}: ${w ? w.n : 'пусто'}">${w ? `<span ${cellLook(w.q)}>${itemIcon(ITEMS[w.t], w.q)}<small>${w.l}</small></span>` : `<span class="slot gh">${artIcon(ghostIcon(k))}</span>`}${n}</button>`;
};

export const slotCells = a => a.map(slotCell).join('');

/* Герой и слоты вокруг него, украшения, спутники */
export function renderBodySlots() {
  $('pd').innerHTML =
    `<div class="col">${slotCells(['shoulders', 'bracers', 'hands', 'legs', 'weapon'])}</div>
      <div class="mid">
        <div class="top">${slotCells(['wings', 'head', 'chest'])}</div>
        <div class="fig" role="img" aria-label="Герой в надетой экипировке"></div>
      </div>
      <div class="col">${slotCells(['cloak', 'back', 'belt', 'feet', 'off'])}</div>`;
  showHero('gear', $('pd').querySelector('.fig'));
  $('jw').innerHTML = slotCells(['neck', 'ear1', 'ear2', 'ring1', 'ring2']);
  $('cp').innerHTML = slotCells(['spirit', 'pet', 'mount']);
}

/* Весь раздел «Персонаж и слоты» */
export function renderGear() {
  renderBodySlots();
  $('fams').innerHTML = slotCells(SPECIAL_FAMILIES);
  $('gd1').innerHTML = slotInfo(state.gs);
}
