/**
 * Что на самом деле делает каждое из четырех мест вещи: работает, закрыто качеством или не помещается.
 */
import { COMPANIONS } from '../../data/companions.js';
import { QUALITY } from '../../data/quality.js';
import { buildItem } from '../../rules/item.js';
import { propsOf } from '../../rules/props.js';

/* Усиленная характеристика спутника, у остальных вещей пусто */
export const strongProp = (s, by) => COMPANIONS[s]?.[by.co[s]][2];

const valueOn = (it, id) => it.sec.find(x => x[0] === id && !x[2])?.[1];

/* Места вещи: [{ id, value, opens }]. value - число сейчас, opens - качество, на котором место откроется
   или -1, если строка не появится ни на каком. Считает buildItem, поэтому ответ всегда совпадает с вещью */
export function placesOf(c, s, l, q, by) {
  const items = QUALITY.map((_, x) => buildItem(c, s, l, x, by));
  return propsOf(c, s, by).map(id => ({
    id,
    value: valueOn(items[q], id),
    opens: items.findIndex(it => valueOn(it, id) !== undefined),
  }));
}
