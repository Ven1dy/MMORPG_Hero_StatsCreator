/**
 * Дроп: шансы качеств и случайный выбор.
 */
import { QUALITY } from '../data/quality.js';
import { dungeonMaxQuality, qualityRange } from './power.js';

/* Шансы качеств источника в процентах */
export const dropOdds = (id, l) => {
  const a = qualityRange(id)[0],
    b = id === 'dun' ? dungeonMaxQuality(l) : qualityRange(id)[1],
    f = { quest: 1, mob: 0.38, dun: 0.42, hard: 0.5, boss: 0.62 }[id];
  const w = QUALITY.map((_, q) => (q < a || q > b ? 0 : f ** (q - a))),
    s = w.reduce((x, y) => x + y);
  return w.map(x => (x / s) * 100);
};

export const rollIndex = w => {
  let r = Math.random() * 100;
  for (let i = 0; i < w.length; i++) {
    r -= w[i];
    if (r < 0) return i;
  }
  return w.findLastIndex(x => x > 0);
};

/* Руда, кожа и эссенция за обычный данж: вместе на одну вещь Common того же уровня */
export const dungeonResources = l => {
  const n = Math.round((10 + l) / 3);
  return { ore: n, hide: n, ess: n };
};

/* Шанс вещи с одного моба, % */
export const MOB_CHANCE = 0.5;
