/**
 * Вещь планировщика ячейкой. Вид общий с вкладкой «Герой»: src/items/cell.js.
 */
import { itemCell, itemPicture } from '../../items/cell.js';
import { ITEMS } from '../data/items.js';
import { uniqueOf } from '../rules/unique.js';
import { itemIcon } from './icon.js';
import { slotImage, weaponImage } from '../../character/ui/item-image.js';

/* Рисунок вещи: у именной он тот же, что на вкладке «Герой» */
export function lootPicture(it) {
  const x = uniqueOf(it);
  if (!x) return itemIcon(ITEMS[it.t], it.q);
  return itemPicture(x.slot === 'weapon' ? weaponImage(x.cls, x.i) : slotImage(x.slot, it.q, x.cls));
}

/* Пометка в углу: часть боссового набора или именная вещь */
const uniqueMark = it => {
  const x = uniqueOf(it);
  return x ? (x.trio ? ' st' : ' im') : '';
};

/* tip - показать карточку вещи при наведении. Вещи, которой еще нет, карточка не нужна */
export const lootCell = (it, { tag, more = '', attrs = '', tip = true } = {}) =>
  itemCell({
    tag,
    q: it.q,
    pic: lootPicture(it),
    level: it.l,
    more: more + uniqueMark(it),
    attrs: `${attrs}${tip ? ` data-tip="loot:${it.id}"` : ''}`,
  });
