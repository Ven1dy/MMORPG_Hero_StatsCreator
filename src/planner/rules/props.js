/**
 * Какие свойства у вещи и насколько они велики.
 */
import { MAX_PROPS, PROPS } from '../data/props.js';

/* набор у каждого вида вещи постоянный; строк не больше четырех, каждая растет с рангом: от 1% до 9% */
export const propSet = (k, t) => PROPS[k].map((_, i) => (i * 2 + t * 2) % PROPS[k].length);

export const propValue = q => Math.max(1, q - 1);

export const itemProps = (k, q, t) =>
  propSet(k, t)
    .slice(0, MAX_PROPS[q])
    .map(i => [i, propValue(q)]);
