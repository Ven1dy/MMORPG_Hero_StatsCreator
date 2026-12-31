/**
 * Какие свойства у вещи и насколько они велики.
 */
import { TECHNIQUES } from '../data/branches.js';
import { ITEMS } from '../data/items.js';
import { BASE_PROPS, MAX_PROPS } from '../data/props.js';
import { PROP_PLACE, STONES } from '../data/treatments.js';
import { branchOf } from './branches.js';

/* набор у каждого вида вещи постоянный; строк не больше четырех, каждая растет с рангом: от 1% до 9% */
export const propSet = (k, t) => Array.from({ length: BASE_PROPS }, (_, i) => (i * 2 + t * 2) % BASE_PROPS);

export const propValue = q => Math.max(1, q - 1);

export const itemProps = (k, q, t) =>
  propSet(k, t)
    .slice(0, MAX_PROPS[q])
    .map(i => [i, propValue(q)]);

/* Свойства вещи вместе с работой мастера. tr - обработка, tc - именной прием, gem - камень.
   Каждая механика занимает место обычного свойства, поэтому строк больше не становится.
   Третье поле строки говорит, откуда она: treatment, technique или stone */
export const craftedProps = it => {
  const T = ITEMS[it.t],
    p = itemProps(T.k, it.q, it.t),
    put = (from, i, v = propValue(it.q)) => {
      if (p[PROP_PLACE[from]]) p[PROP_PLACE[from]] = [i, v, from];
    };
  if (it.tr !== undefined) put('treatment', it.tr);
  if (it.tc) put('technique', TECHNIQUES[T.k][branchOf(T, it.w)].p);
  if (it.gem) put('stone', STONES[it.gem.id].p, propValue(Math.min(it.gem.q, it.q)));
  return p;
};
