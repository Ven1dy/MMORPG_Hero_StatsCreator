/**
 * Слоты вокруг героя.
 */
import { QUALITY } from '../../data/quality.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { itemImage, slotImage } from '../../ui/item-image.js';
import { $ } from '../../../core/dom.js';

export const slotButton = s => {
  const it = totals.items.find(x => x.s === s);
  if (!it)
    return `<span class="cs none" title="Лук и посох двуручные"><img src="${slotImage(s)}" alt="Щит закрыт двуручным оружием"></span>`;
  return `<button class="cs${hero.sel === s ? ' sel' : ''}${it.imm ? ' im' : ''}${it.set !== undefined || it.trio ? ' st' : ''}" style="--c:${QUALITY[it.q][1]}" data-c="sel:${s}" aria-pressed="${hero.sel === s}" aria-label="${it.sn}: ${it.n}" data-tip="item:${s}"><img src="${itemImage(it)}" alt=""></button>`;
};

export function renderSlots() {
  $('cl').innerHTML = ['head', 'shoulders', 'chest', 'bracers', 'hands', 'legs', 'feet']
    .map(slotButton)
    .join('');
  $('cr').innerHTML = ['wings', 'cloak', 'back', 'belt', 'weapon', 'off', 'spirit'].map(slotButton).join('');
  $('cb').innerHTML = ['neck', 'ear1', 'ear2', 'ring1', 'ring2', 'pet', 'mount'].map(slotButton).join('');
}
