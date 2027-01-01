/**
 * Сила вещи: уровень, качество, источник, свойства и уникальный эффект.
 */
import { UNIQUE_POWER } from '../data/bosses.js';
import { ITEMS } from '../data/items.js';
import { uniqueOf } from './unique.js';
import { isEndgame } from '../../character/rules/quality.js';

/* Худшее и лучшее качество источника */
export const qualityRange = id =>
  ({ quest: [0, 0], mob: [0, 2], dun: [2, 6], craft: [1, 10], hard: [5, 10], boss: [6, 10] })[id];

/* Граница еще не утверждена, рисуется пунктиром */
export const isDraft = (id, q) => (id === 'hard' || id === 'boss' ? q < 8 : false);

export const qualityMultiplier = q => 1 + q * 0.2;

export const basePower = (l, q, src) =>
  Math.round(l * qualityMultiplier(q) * (src === 'quest' || src === 'mob' ? 0.8 : src === 'craft' ? 1.3 : 1));

/* Прибавка за уникальный эффект, %. Ниже Legendary и 50 уровня он не работает, как и на вкладке «Герой» */
export const uniqueBonus = it => (uniqueOf(it) && isEndgame(it.l, it.q) ? UNIQUE_POWER : 0);

/* Сила вещи. У вещи одного качества свой разброс урона (r) и свои свойства (p), каждое свойство дает 2% силы */
export const itemPower = it =>
  Math.round(
    basePower(it.l, it.q, it.src) *
      (ITEMS[it.t].m ?? 1) *
      (it.r ?? 1) *
      (1 + 0.02 * (it.p?.length || 0)) *
      (1 + uniqueBonus(it) / 100),
  ) || 1;

/* Лучшее качество обычного данжа на этом уровне */
export const dungeonMaxQuality = l => (l < 20 ? 4 : l < 40 ? 5 : 6);
