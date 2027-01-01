/**
 * Слоты вокруг героя.
 */
import { QUALITY } from '../../data/quality.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { itemImage, slotImage } from '../../ui/item-image.js';
import { $ } from '../../../core/dom.js';
import { SLOT_PLACES } from '../../../core/slot-places.js';

export const slotButton = s => {
  const it = totals.items.find(x => x.s === s);
  if (!it)
    return `<span class="cs none" title="Лук и посох двуручные"><img src="${slotImage(s)}" alt="Щит закрыт двуручным оружием"></span>`;
  return `<button class="cs${hero.sel === s ? ' sel' : ''}${it.imm ? ' im' : ''}${it.set !== undefined || it.trio ? ' st' : ''}" style="--c:${QUALITY[it.q][1]}" data-c="sel:${s}" aria-pressed="${hero.sel === s}" aria-label="${it.sn}: ${it.n}" data-tip="item:${s}"><img src="${itemImage(it)}" alt=""></button>`;
};

export function renderSlots() {
  $('cl').innerHTML = SLOT_PLACES.left.map(slotButton).join('');
  $('cr').innerHTML = SLOT_PLACES.right.map(slotButton).join('');
  $('cb').innerHTML = SLOT_PLACES.bottom.map(slotButton).join('');
}
