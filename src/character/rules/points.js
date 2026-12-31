/**
 * Очки характеристик: сколько их на уровне и как они делятся.
 */
import { CLASSES } from '../data/classes.js';
import { GAME } from '../data/game.js';
import { RACES } from '../data/races.js';

export const splitPoints = (tot, share) => {
  const k = Object.keys(share),
    sum = k.reduce((a, x) => a + share[x], 0),
    r = k.map(x => [x, (tot * share[x]) / sum]),
    o = Object.fromEntries(r.map(([x, v]) => [x, Math.floor(v)]));
  let left = Math.round(tot) - Object.values(o).reduce((a, b) => a + b, 0);
  r.sort((a, b) => (b[1] % 1) - (a[1] % 1));
  for (let i = 0; left > 0; i = (i + 1) % r.length, left--) o[r[i][0]]++;
  return o;
};

/* Очки вещи. before - сколько очков на вещах перед ней: ошибка округления переходит на следующую вещь,
   поэтому на всем герое доли сходятся с долями класса и на мелких вещах первых уровней */
export const itemPoints = (tot, share, before) => {
  const k = Object.keys(share),
    sum = k.reduce((a, x) => a + share[x], 0),
    given = Object.fromEntries(k.map(x => [x, 0])),
    o = { ...given };
  for (let n = 1; n <= before + tot; n++) {
    const lack = x => (n * share[x]) / sum - given[x],
      best = k.reduce((a, x) => (lack(x) > lack(a) + 1e-9 ? x : a));
    given[best]++;
    if (n > before) o[best]++;
  }
  return o;
};

/* Доля одной характеристики в очках вещи, без округления */
export const exactShare = (tot, share, k) => (tot * share[k]) / Object.values(share).reduce((a, x) => a + x, 0);

export const pointShares = (c, race) => {
  const s = { ...CLASSES[c].s };
  for (const [k, v] of Object.entries(RACES[race][1])) s[k === 'main' ? CLASSES[c].main : k] += v;
  return s;
};

export const levelStats = (c, race, l) =>
  splitPoints(GAME.START + GAME.PERLV * (l - 1), pointShares(c, race));
