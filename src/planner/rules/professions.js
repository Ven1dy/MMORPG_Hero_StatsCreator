/**
 * Очки профессий и кап.
 */
import { CAP_COST, TOTAL_POINTS } from '../data/professions.js';
import { state } from '../state.js';

/* Сколько очков уже вложено в профессию */
export const pointsSpent = p => CAP_COST.slice(0, (p.cap - 10) / 10).reduce((a, b) => a + b, 0);

/* Очков вложено во все профессии */
export const pointsUsed = () => state.prof.reduce((a, p) => a + pointsSpent(p), 0);

/* Поднять кап до l, пока хватает очков */
export function raiseCap(i, l) {
  const s = state.prof[i];
  let left = TOTAL_POINTS - pointsUsed();
  while (s.cap < l) {
    const c = CAP_COST[(s.cap - 10) / 10];
    if (c > left) break;
    left -= c;
    s.cap += 10;
  }
}
