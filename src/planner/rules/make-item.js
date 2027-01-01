/**
 * Новая вещь: вид, имя, разброс силы, свойства.
 */
import { randomInt } from '../../core/math.js';
import { SUFFIXES, adjectiveFor } from '../data/item-names.js';
import { ITEMS } from '../data/items.js';
import { itemProps } from './props.js';
import { state } from '../state.js';

/* сначала слот, потом вид вещи: иначе из-за 22 видов оружия падало бы одно оружие */
export const ITEM_FAMILIES = [...new Set(ITEMS.map(x => x.s))];

/* Номера видов для слота */
export const kindsOf = f => ITEMS.map((_, i) => i).filter(i => ITEMS[i].s === f);

/* Случайный вид вещи для источника */
export const pickItemType = src => {
  /* спутники и особые предметы - из данжей и с боссов. Приручения, заданий и достижений в симуляторе нет */
  const sp = ['dun', 'hard', 'boss'].includes(src) && Math.random() < 0.18,
    f = ITEM_FAMILIES.filter(x => (ITEMS[kindsOf(x)[0]].k === 3) === sp),
    l = kindsOf(f[randomInt(0, f.length - 1)]);
  return l[randomInt(0, l.length - 1)];
};

/* Новая вещь: src источник, l уровень, q качество, t вид, w вес брони */
export const makeItem = (src, l, q, t, w) => {
  const T = t ?? pickItemType(src),
    it = ITEMS[T];
  return {
    id: state.uid++,
    src,
    l,
    q,
    t: T,
    r: randomInt(90, 110) / 100,
    p: itemProps(it.k, q, T),
    ...(it.k === 1 ? { w: w ?? randomInt(0, 2) } : {}),
    n: adjectiveFor(it, q) + ' ' + it.n + (q > 4 ? ' ' + SUFFIXES[randomInt(0, SUFFIXES.length - 1)] : ''),
  };
};
