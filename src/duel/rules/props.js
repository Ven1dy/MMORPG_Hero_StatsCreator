/**
 * Свои доп. характеристики бойца арены: что игрок поменял на вещах героя и сколько это дает бойцу.
 */
import { CLASS_POOLS } from '../../character/data/slot-pools.js';
import { SECONDARY, isPlanned } from '../../character/data/secondary.js';
import { buildFighter, chosenProps } from './fighter.js';

/* Характеристики, которых нет на стандартных вещах: [{ id, n, v, off }]. v - сумма со всех вещей,
   off - бой ее пока не знает. Строки, закрытые низким качеством, не считаются */
export function fighterProps(f) {
  const own = chosenProps(f);
  if (!own) return [];
  const sums = {};
  for (const it of buildFighter(f).R.items)
    for (const [id, v] of it.sec)
      if (own[it.s] && !CLASS_POOLS[f.c][it.s].includes(id)) sums[id] = (sums[id] || 0) + v;
  return Object.keys(sums).map(id => ({ id, n: SECONDARY[id][0], v: sums[id], off: isPlanned(id) }));
}
