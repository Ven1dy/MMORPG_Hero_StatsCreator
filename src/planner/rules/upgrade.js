/**
 * Улучшение у мастера: шаг качества и цена.
 */
import { clamp } from '../../core/math.js';
import { CRYSTAL_COST } from '../data/craft-costs.js';
import { SUFFIXES, adjectiveFor } from '../data/item-names.js';
import { ITEMS } from '../data/items.js';
import { RESOURCES } from '../data/resources.js';
import { craftCost } from './craft.js';
import { findItem, wornItems } from './equip.js';
import { craftedProps } from './props.js';
import { state } from '../state.js';

/* Один шаг, имя именной вещи при этом не меняется: качество +1, каждое свойство +1%, до Epic открывается по одному новому. Случайности нет, поэтому показ совпадает с итогом */
export const raiseQuality = it => {
  const q = it.q + 1,
    T = ITEMS[it.t],
    h = it.id * 7 + q * 3,
    p = craftedProps({ ...it, q });
  const sf = SUFFIXES.find(s => it.n.endsWith(s)) || SUFFIXES[h % SUFFIXES.length];
  return { ...it, q, p, n: it.u ? it.n : adjectiveFor(T, q) + ' ' + T.n + (q > 4 ? ' ' + sf : '') };
};

export const raiseTo = (it, q) => {
  while (it.q < q) it = raiseQuality(it);
  return it;
};

/* Та же вещь в качестве ниже нынешнего. Только для сравнения: понизить вещь по-настоящему нельзя */
export const lowerTo = (it, q) => {
  const T = ITEMS[it.t],
    sf = SUFFIXES.find(s => it.n.endsWith(s));
  return { ...it, q, p: craftedProps({ ...it, q }), n: it.u ? it.n : adjectiveFor(T, q) + ' ' + T.n + (q > 4 && sf ? ' ' + sf : '') };
};

/* Та же вещь в любом качестве */
export const itemAt = (it, q) => (q < it.q ? lowerTo(it, q) : raiseTo(it, q));

/* Полная цена от нынешнего качества до q */
export const upgradeCost = (it, q) => {
  const t = { ore: 0, hide: 0, ess: 0, cry: 0, heart: 0, bossh: 0, gold: 0 };
  for (let i = it.q + 1; i <= q; i++) {
    const c = craftCost(ITEMS[it.t].k, it.l, i);
    for (const k in c) t[k] += c[k];
    t.cry += CRYSTAL_COST[i];
  }
  return t;
};

/* Вещь на алтаре - та, что выбрана в сумке или на герое */
export const upgradeItem = () => findItem(state.sel);

/* Что возвысить, если ничего не выбрано: самое слабое оружие, потом любая вещь не на вершине */
export const firstToUpgrade = () => {
  const a = [...wornItems(), ...state.bag];
  return a.filter(x => x.q < 10 && ITEMS[x.t].s === 'weapon').sort((x, y) => x.q - y.q)[0] || a.find(x => x.q < 10) || a[0];
};

/* Выбранное качество, любое из одиннадцати. Пока не выбрано - следующее */
export const upgradeTarget = it => clamp(state.ft ?? it.q + 1, 0, 10);

/* Чего не хватает для этой цены */
export const missingResources = c => RESOURCES.filter(([k]) => c[k] > state.res[k]);
