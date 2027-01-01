/**
 * Надетая вещь ячейкой: такой же вид и та же карточка при наведении, что у слотов вокруг героя.
 */
import { itemImage, slotImage } from './item-image.js';
import { slotQuality } from '../state.js';
import { totals } from '../totals.js';
import { itemCell, itemPicture } from '../../items/cell.js';

/* s - слот, name - подпись для чтения вслух. tag span - ячейка внутри другой кнопки */
export function slotCell(s, { name = '', more = '', attrs = '', tag = 'button' } = {}) {
  const it = totals.items.find(x => x.s === s);
  return itemCell({
    tag,
    q: it?.q ?? slotQuality(s),
    pic: itemPicture(it ? itemImage(it) : slotImage(s)),
    level: it?.l,
    more,
    attrs: [attrs, name && `aria-label="${name}"`, it && `data-tip="item:${s}"`].filter(Boolean).join(' '),
  });
}
