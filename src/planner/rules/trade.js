/**
 * Разбор на ресурсы и продажа торговцу.
 */
import { COST_MULTIPLIER, CRYSTAL_COST } from '../data/craft-costs.js';
import { ITEMS } from '../data/items.js';
import { baseCost } from './craft.js';
import { crystalNames } from './names.js';

export const salvageReturn = it => {
  const c = baseCost(ITEMS[it.t].k, it.l),
    f = 0.3 * COST_MULTIPLIER[it.q];
  return {
    ore: Math.round(c.ore * f),
    hide: Math.round(c.hide * f),
    ess: Math.round(c.ess * f),
    cry: it.q > 2 ? Math.round(CRYSTAL_COST[it.q] * 0.3) : 0,
  };
};

export const sellPrice = it => Math.round((it.l + 4) * [0.5, 1, 2, 4, 7, 12, 20, 35, 60, 110, 200][it.q]);

export const resourceText = r =>
  [
    ['ore', 'руды'],
    ['hide', 'кожи'],
    ['ess', 'эссенции'],
    ['cry', crystalNames()[2]],
  ]
    .filter(([k]) => r[k])
    .map(([k, n]) => r[k] + ' ' + n)
    .join(', ');
