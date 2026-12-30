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

export const pointShares = (c, race) => {
  const s = { ...CLASSES[c].s };
  for (const [k, v] of Object.entries(RACES[race][1])) s[k === 'main' ? CLASSES[c].main : k] += v;
  return s;
};

export const levelStats = (c, race, l) =>
  splitPoints(GAME.START + GAME.PERLV * (l - 1), pointShares(c, race));
