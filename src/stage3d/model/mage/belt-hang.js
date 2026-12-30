/**
 * Места на поясе: точка обвода и посадка вещи на бедро.
 */
import { T } from '../../kit/three.js';
import { skirt, round } from './form.js';
import { facing } from './gems.js';

/* Точка на поясе: a - угол, k - отступ наружу */
export const waist = (a, y, k = 0) => round(a, y, skirt(y), 0.085 + k);

/* Поместить форму на бедро: угол a, высота y, отступ k, наклон tilt */
export const hang = (a, y, k, tilt = 0) => {
  const p = waist(a, y, k);
  return facing(p, [Math.sin(a), -0.12, Math.cos(a)]).multiply(new T.Matrix4().makeRotationZ(tilt));
};
