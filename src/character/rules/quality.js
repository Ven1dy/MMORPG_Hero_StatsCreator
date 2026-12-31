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
  if (!isFlat(id)) return Math.round(v * 10) / 10;
  const n = v * (0.06 + (0.94 * l) / MAX_LEVEL);
  /* здоровье за удар мало: до целых его округлять нельзя, иначе на 10 уровне строка дает столько же, сколько на 50 */
  return isFlat(id) === 'hph' ? Math.max(0.1, Math.round(n * 10) / 10) : Math.max(1, Math.round(n));
};

export const isEndgame = (l, q) => l >= MAX_LEVEL && q >= ENDGAME_QUALITY;
