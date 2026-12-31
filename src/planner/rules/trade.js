/**
 * Разбор на ресурсы и продажа торговцу.
 */
import { COST_MULTIPLIER, CRYSTAL_COST } from '../data/craft-costs.js';
import { ITEMS } from '../data/items.js';
import { RESOURCES } from '../data/resources.js';
import { branchBonus, branchOf } from './branches.js';
import { baseCost } from './craft.js';
import { crystalNames } from './names.js';

export const salvageReturn = it => {
  const T = ITEMS[it.t],
    c = baseCost(T.k, it.l),
    f = (T.k < 3 ? branchBonus(T.k, branchOf(T, it.w)).salvage : 0.3) * COST_MULTIPLIER[it.q];
  return {
    ore: Math.round(c.ore * f),
    hide: Math.round(c.hide * f),
    ess: Math.round(c.ess * f),
    cry: it.q > 2 ? Math.round(CRYSTAL_COST[it.q] * 0.3) : 0,
  };
};

export const sellPrice = it => Math.round((it.l + 4) * [0.5, 1, 2, 4, 7, 12, 20, 35, 60, 110, 200][it.q]);

/* Цена строкой: все ресурсы вместе с золотом, Ядрами и Сердцами */
export const costText = cost =>
  RESOURCES.filter(([k]) => cost[k])
    .map(([k, n]) => `${n.toLowerCase()} ${cost[k]}`)
    .join(', ');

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
