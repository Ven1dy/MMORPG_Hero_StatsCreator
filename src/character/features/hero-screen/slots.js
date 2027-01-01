/**
 * Слоты вокруг героя.
 */
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { itemImage, slotImage } from '../../ui/item-image.js';
import { $ } from '../../../core/dom.js';
import { itemCell, itemPicture } from '../../../items/cell.js';
import { SLOT_PLACES } from '../../../core/slot-places.js';

export const slotButton = s => {
  const it = totals.items.find(x => x.s === s);
  if (!it)
    return `<span class="slot none" title="Лук и посох двуручные" role="img" aria-label="Щит закрыт двуручным оружием">${itemPicture(slotImage(s))}</span>`;
  return itemCell({
    q: it.q,
    pic: itemPicture(itemImage(it)),
    level: it.l,
    more: `${hero.sel === s ? ' sel' : ''}${it.imm ? ' im' : it.set !== undefined || it.trio ? ' st' : ''}`,
    attrs: `data-c="sel:${s}" aria-pressed="${hero.sel === s}" aria-label="${it.sn}: ${it.n}" data-tip="item:${s}"`,
  });
};

export function renderSlots() {
  $('cl').innerHTML = SLOT_PLACES.left.map(slotButton).join('');
  $('cr').innerHTML = SLOT_PLACES.right.map(slotButton).join('');
  $('cb').innerHTML = SLOT_PLACES.bottom.map(slotButton).join('');
}
