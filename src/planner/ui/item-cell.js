/**
 * Вещь планировщика ячейкой. Вид общий с вкладкой «Герой»: src/items/cell.js.
 */
import { itemCell } from '../../items/cell.js';
import { ITEMS } from '../data/items.js';
import { itemIcon } from './icon.js';

/* tip - показать карточку вещи при наведении. Вещи, которой еще нет, карточка не нужна */
export const lootCell = (it, { tag, more, attrs = '', tip = true } = {}) =>
  itemCell({
    tag,
    q: it.q,
    pic: itemIcon(ITEMS[it.t], it.q),
    level: it.l,
    more,
    attrs: `${attrs}${tip ? ` data-tip="loot:${it.id}"` : ''}`,
  });
