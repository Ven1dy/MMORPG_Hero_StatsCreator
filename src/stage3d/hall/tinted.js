/**
 * Окраска в цвет класса.
 */
import { color } from '../kit/math.js';

/* Материал, который красится в цвет класса: k - яркость, to - примесь белого */
export const tinted = (stage, m, k, to = 0.0) => {
  stage.tints.push(c => m.color.copy(c).lerp(color('#fff'), to).multiplyScalar(k));
  return m;
};
