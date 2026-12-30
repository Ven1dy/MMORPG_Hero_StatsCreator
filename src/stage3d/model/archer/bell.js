/**
 * Разметка пол куртки: колокол вокруг бедер. По ней лежат полы и пластины, свисающие с пояса.
 */
import { T } from '../../kit/three.js';
import { table } from './curves.js';

const V = T.Vector3;

/* Колокол вокруг бедер: высота, полуширина, полуглубина */
const BELL = table([
  [0.7, 0.6, 0.44],
  [1.0, 0.53, 0.4],
  [1.4, 0.475, 0.35],
  [1.7, 0.41, 0.305],
  [1.9, 0.35, 0.265],
  [2.08, 0.31, 0.235],
]);

export const bell = (a, y, h = 0) => {
  const [w, d] = BELL(y);
  return new V(Math.sin(a) * (w + h), y, Math.cos(a) * (d + h));
};
