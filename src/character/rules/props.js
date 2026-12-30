/**
 * Доп. характеристики и тип брони, которые игрок выбрал для вещи.
 * by.p[слот][место] - код характеристики, пусто - стандартная из slot-pools.js. by.ar[слот] - тип брони.
 */
import { ARMOR_TYPES, nativeArmor } from '../data/armor-types.js';
import { GAME } from '../data/game.js';
import { SECONDARY } from '../data/secondary.js';
import { CHOICES, CLASS_ONLY } from '../data/slot-choices.js';
import { CLASS_POOLS, CLASS_STATS } from '../data/slot-pools.js';
import { SLOT_BY_ID } from '../data/slots.js';

export const armorOf = (c, s, by) => (by.ar?.[s] in ARMOR_TYPES ? by.ar[s] : nativeArmor(c));

/* Все, что можно поставить в слот этому классу: сначала стандартные */
export const choicesFor = (c, s) =>
  [...CLASS_POOLS[c][s], ...CHOICES[SLOT_BY_ID[s][3]].map(x => CLASS_STATS[c][x] || x)].filter(
    (x, i, a) => a.indexOf(x) === i && (!CLASS_ONLY[x] || CLASS_ONLY[x].includes(c)),
  );

/* Характеристики вещи по местам. Неизвестные и повторы заменяются стандартными */
export function propsOf(c, s, by) {
  const pool = CLASS_POOLS[c][s],
    own = by.p?.[s];
  if (!own) return pool;
  const can = choicesFor(c, s),
    out = pool.map((_, i) => (can.includes(own[i]) && own.indexOf(own[i]) === i ? own[i] : null)),
    spare = pool.filter(x => !out.includes(x));
  return out.map((x, i) => x ?? (spare.includes(pool[i]) ? spare.splice(spare.indexOf(pool[i]), 1)[0] : spare.shift()));
}

/* На скольких вещах уже стоит характеристика, кроме слота except */
export const countSame = (c, id, by, slots, except) =>
  slots.filter(s => s !== except && propsOf(c, s, by).includes(id)).length;

/* Почему характеристику нельзя поставить на это место; пусто - можно */
export function whyNot(c, s, place, id, by, slots) {
  const now = propsOf(c, s, by);
  if (now[place] === id) return '';
  if (now.includes(id)) return 'Уже есть на этой вещи';
  if (countSame(c, id, by, slots, s) >= GAME.SAME) return `Уже на ${GAME.SAME} вещах, больше нельзя`;
  return '';
}

/* Поставить характеристику на место. Вся строка записывается целиком: так сборка не зависит от мастерской */
export function setProp(c, s, place, id, by) {
  if (!(id in SECONDARY)) return;
  const now = [...propsOf(c, s, by)];
  now[place] = id;
  (by.p ??= {})[s] = now;
  if (now.every((x, i) => x === CLASS_POOLS[c][s][i])) delete by.p[s];
}

export function setArmor(c, s, type, by) {
  (by.ar ??= {})[s] = type;
  if (type === nativeArmor(c)) delete by.ar[s];
}
