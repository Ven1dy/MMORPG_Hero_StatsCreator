/**
 * Меховой ворот: густые пряди вдоль кривой от груди через плечи за шею.
 */
import { vec3 } from '../../kit/math.js';
import { smoothCurve } from '../../kit/shapes.js';
import { tube } from '../../kit/tube.js';
import { ribbon } from './strip.js';

const TUFT = [
  [-1, 0],
  [0, 1],
  [1, 0],
];

/* Половина ворота, вторая - отражением: от груди вверх, через трапецию к середине спины */
const LINE = [
  [0.325, 2.86, 0.325],
  [0.297, 2.95, 0.285],
  [0.27, 3.045, 0.155],
  [0.25, 3.065, -0.03],
  [0.18, 3.04, -0.2],
  [0.08, 3.008, -0.262],
  [-0.02, 3.0, -0.27],
];

/* Псевдослучай от номера: ворот одинаков при каждой постройке */
const rnd = i => {
  const v = Math.sin(i * 127.1 + 3.7) * 43758.5;
  return v - Math.floor(v);
};

/* Пряди идут рядами: каждая прижата к валику и смотрит вниз по кривой, концы выступают за его край. Шаг - несколько рядов */
export function* furCollar(bag, { long = 1, n = 42, rows = 12 } = {}) {
  const c = smoothCurve(LINE),
    o = vec3(0, 2.86, 0),
    thick = k => 0.066 * Math.min(1, 0.35 + k * 3);
  yield* bag.mirroredSteps(function* () {
    bag.add('pelt', tube(c, k => thick(k) * 0.92, 16, 8));
    for (let i = 0; i < n; i++) {
      if (i % 6 === 5) yield;
      for (let j = 0; j < rows; j++) {
        const id = i * rows + j,
          k = Math.min(1, (i + rnd(id)) / n),
          p = c.getPointAt(k),
          t = c.getTangentAt(k),
          out = p.clone().sub(o).normalize(),
          side = t.clone().cross(out).normalize(),
          a = -1.9 + (j / (rows - 1)) * 3.8 + rnd(id + 9) * 0.4,
          d = out.clone().cross(t).cross(t).negate().normalize().multiplyScalar(Math.cos(a)).addScaledVector(side, Math.sin(a)),
          l = (0.055 + 0.045 * rnd(id + 5)) * long,
          flow = side.clone().multiplyScalar(Math.sin(a) * 0.35).addScaledVector(t, -1.2 + rnd(id + 2) * 0.7).add(vec3((rnd(id + 3) - 0.5) * 0.7, -0.3, 0)),
          face = d.clone().add(vec3(0, 0.5, 0.25)).normalize(),
          b = p.clone().addScaledVector(d, thick(k) * 0.8),
          P = [b, b.clone().addScaledVector(d, l * 0.35).addScaledVector(flow, l * 0.5), b.clone().addScaledVector(d, l * 0.3).addScaledVector(flow, l * 1.15)];
        bag.add('pelt', ribbon(P, [face, face, face], { w: v => 0.016 * (1 - v ** 1.7) + 0.0006, h: v => 0.006 * (1 - v), cut: TUFT }));
      }
    }
  });
}
