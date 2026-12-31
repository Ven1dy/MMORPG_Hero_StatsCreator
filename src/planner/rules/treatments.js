/**
 * Заточка, подкладка и камни: что открыто мастеру, сколько стоит и как применяется.
 */
import { STONES, STONE_MIN_QUALITY, STONE_PRICE, TREATMENTS } from '../data/treatments.js';
import { ITEMS } from '../data/items.js';
import { MAX_PROPS } from '../data/props.js';
import { state } from '../state.js';
import { branchOf, forkPick } from './branches.js';
import { craftCost, openedQualities } from './craft.js';
import { craftLimit } from './professions.js';
import { craftedProps } from './props.js';
import { missingResources } from './upgrade.js';

/* Обработка, открытая ветке: общий список и прием третьего ранга */
export const treatmentOptions = (k, i) => {
  const T = TREATMENTS[k],
    learned = T?.learned[forkPick(k, i, 3)];
  return T ? [...T.list, ...(learned ? [learned] : [])] : [];
};

/* Обработка, выбранная для крафта, или undefined */
export const chosenTreatment = (k, i) => treatmentOptions(k, i).find(x => x.p === state.trt[k])?.p;

const pay = cost => {
  if (missingResources(cost).length) return false;
  for (const id in cost) state.res[id] -= cost[id];
  return true;
};

const refresh = it => {
  it.p = craftedProps(it);
};

/* Заточить готовое оружие, в том числе добытое. Без свойств точить нечего */
export const sharpenCost = it => ({ ess: Math.round((10 + it.l) / 2), gold: 10 + it.l });

export function sharpen(it, p) {
  const T = ITEMS[it.t];
  if (T.k !== 0 || !MAX_PROPS[it.q] || it.tr === p || !treatmentOptions(0, branchOf(T)).some(x => x.p === p) || !pay(sharpenCost(it)))
    return false;
  it.tr = p;
  refresh(it);
  return true;
}

/* Камень открыт сразу или развилкой третьего ранга в любой ветке ювелира */
export const isStoneOpen = id =>
  STONES[id].fork === undefined || state.br[2].some((_, i) => forkPick(2, i, 3) === STONES[id].fork);

/* Редкость огранки: лучшая, открытая ювелиру */
export const stoneQuality = () => openedQualities(state.prof[2].lv, Math.max(...state.br[2])).at(-1);

export const stoneCost = q => {
  const c = craftCost(2, craftLimit(state.prof[2]), q);
  return Object.fromEntries(['ore', 'ess', 'gold'].map(id => [id, Math.round(c[id] * STONE_PRICE)]));
};

/* Ограненные камни: ключ "камень-редкость", значение - сколько штук */
export const stoneStock = () =>
  Object.entries(state.gems)
    .filter(([, n]) => n > 0)
    .map(([key, n]) => ({ key, id: key.split('-')[0], q: +key.split('-')[1], n }));

export function cutStone(id) {
  const q = stoneQuality();
  if (!isStoneOpen(id) || !pay(stoneCost(q))) return false;
  state.gems[`${id}-${q}`] = (state.gems[`${id}-${q}`] ?? 0) + 1;
  return true;
}

export const fitsStone = (it, id) => ITEMS[it.t].k === STONES[id].k && it.q >= STONE_MIN_QUALITY;

/* Вставить камень из запаса. Прежний камень пропадает */
export function insertStone(it, key) {
  const [id, q] = key.split('-');
  if (!state.gems[key] || !fitsStone(it, id)) return false;
  state.gems[key]--;
  if (!state.gems[key]) delete state.gems[key];
  it.gem = { id, q: +q };
  refresh(it);
  return true;
}
