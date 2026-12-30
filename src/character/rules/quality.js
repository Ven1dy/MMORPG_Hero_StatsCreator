/**
 * Что дает качество: множитель силы, число и размер доп. характеристик.
 */
import { ENDGAME_QUALITY, GAME, MAX_LEVEL } from '../data/game.js';
import { SECONDARY, isFlat } from '../data/secondary.js';

export const qualityMultiplier = q => 1 + (q * GAME.RK) / 100;

export const secondaryCount = q => Math.min(GAME.NL, Math.max(0, q - 1));

/* строка растет с рангом ровными шагами: Uncommon - один шаг, Celestial - девять. Проценты зависят только от ранга, прямые прибавки еще и от уровня */
export const secondaryValue = (id, l, q) => {
  const v = (SECONDARY[id][1] * (q - 1)) / 9;
  return isFlat(id) ? Math.max(1, Math.round(v * (0.06 + (0.94 * l) / MAX_LEVEL))) : Math.round(v * 10) / 10;
};

export const isEndgame = (l, q) => l >= MAX_LEVEL && q >= ENDGAME_QUALITY;
