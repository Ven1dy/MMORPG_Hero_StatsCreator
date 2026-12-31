/**
 * Крафт: какие редкости открыты и сколько стоят.
 */
import { CORE_COST, COST_MULTIPLIER, HEART_COST, RANK_REQUIRED, UNLOCK_LEVEL } from '../data/craft-costs.js';
import { QUALITY } from '../data/quality.js';
import { state } from '../state.js';

/* редкость выбирает игрок; до 10 уровня профессии Common и Uncommon, дальше минимум Magic */
export const openedQualities = (lv, b = 0) =>
  QUALITY.map((_, q) => q).filter(q => UNLOCK_LEVEL[q] <= lv && RANK_REQUIRED[q] <= b && (lv < 10 || q > 2));

export const pickQuality = (lv, b) => {
  const o = openedQualities(lv, b);
  return o.findLast(q => q <= state.cq) ?? o[0];
};

export const multiplierText = q => 'x' + String(COST_MULTIPLIER[q]).replace('.', ',');

export const baseCost = (k, l) => {
  const t = 10 + l;
  return [
    { ore: Math.round(t * 0.8), hide: 0, ess: Math.round(t * 0.2) },
    { ore: Math.round(t * 0.35), hide: Math.round(t * 0.5), ess: Math.round(t * 0.15) },
    { ore: Math.round(t * 0.3), hide: 0, ess: Math.round(t * 0.7) },
    { ore: 0, hide: 0, ess: t },
  ][k];
};

/* res - множитель ресурсов от развилки ветки. Золото, Ядра и Сердца он не меняет */
export const craftCost = (k, l, q, res = 1) => {
  const c = baseCost(k, l),
    f = COST_MULTIPLIER[q] * res;
  for (const i in c) c[i] = Math.round(c[i] * f);
  return {
    ...c,
    heart: CORE_COST[q],
    bossh: HEART_COST[q],
    gold: Math.round((10 + l) * COST_MULTIPLIER[q]),
  };
};
