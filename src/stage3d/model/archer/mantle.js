/**
 * Накидка капюшона: ткань собрана шарфом у шеи и ложится складками на плечи, спереди и сзади мыс.
 */
import { addMesh } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { noise, pleat, step } from './curves.js';
import { jewel, stitch } from './details.js';
import { spot } from './maps.js';
import { rimProfile, surface, sweep } from './mesh.js';

const V = T.Vector3,
  TAU = Math.PI * 2;

/* Складки: валики шарфа у шеи и расходящиеся лучи к подолу */
const folds = (a, v, q) =>
  (pleat(v * 7.2 + Math.cos(a - 0.5) * 0.9 + noise(Math.sin(a) * 2, Math.cos(a) * 2) * 0.3) - 0.55) * 0.062 * step(0.62, 0.3, v) +
  (pleat(a * 5 + Math.sin(a * 3) * 0.8 + v) - 0.6) * 0.05 * step(0.25, 0.9, v) +
  (pleat(a * 11 + v * 2) - 0.6) * 0.016 * step(0.45, 1, v) +
  (q ? 0 : noise(Math.sin(a) * 5 + v * 3, Math.cos(a) * 5) * 0.014);

/* Место накидки: a - угол вокруг шеи (0 спереди), v от ворота до подола */
export const mantleMap = q => (a, v, h = 0) => {
  const s = Math.sin(a),
    c = Math.cos(a),
    side = Math.abs(s) ** 1.5,
    point = Math.max(0, Math.abs(c) - 0.4) ** 1.5,
    w = 0.2 + 0.33 * Math.sin((v * Math.PI) / 2) ** 0.95,
    d = 0.19 + 0.165 * Math.sin((v * Math.PI) / 2),
    fall = 0.09 * v * side + (0.2 + (c > 0 ? 0.36 : 0.46) * point) * v ** 1.35 * (1 - side),
    e = folds(a, v, q) + h;
  return new V(s * (w + e * 0.8), 3.13 - fall - 0.02 * v + e * 0.75, c * (d + e) + 0.01);
};

export function buildMantle(to, m) {
  const f = mantleMap(m.q),
    poor = m.q === 0,
    hem = a => (poor ? 1 - 0.09 * Math.abs(noise(a * 5.3)) - 0.08 * Math.abs(noise(a * 13)) : 1),
    a = u => (u - 0.5) * TAU,
    lit = (u, v) => 0.95 + folds(a(u), v, m.q) * 18 - 0.3 * step(0.2, 0, v);
  addMesh(surface(76, 17, (u, v) => f(a(u), v * hem(a(u))), lit), m.cloth, to);
  addMesh(surface(32, 2, (u, v) => f(a(u), (0.5 + v * 0.48) * hem(a(u)), -0.012)), m.lining, to);
  if (poor) {
    stitch(to, f, [[-0.7, 0.55], [-0.5, 0.7], [-0.42, 0.88]], m.thread, 0.004, 0.036);
    return;
  }
  const around = (v, h, n = 76) => Array.from({ length: n }, (_, i) => spot(f, (i / n) * TAU, v, h));
  addMesh(surface(76, 2, (u, v) => f(a(u), 0.86 + v * 0.13, 0.006), (u, v) => lit(u, 0.9) + 0.1), m.coat, to);
  addMesh(sweep(around(0.995, 0.002), rimProfile(0.012, 0.013), { closed: true }), m.trim, to);
  if (m.rich) addMesh(sweep(around(0.855, 0.006), rimProfile(0.006, 0.007), { closed: true }), m.trim, to);
  else stitch(to, f, Array.from({ length: 33 }, (_, i) => [(i / 32) * TAU, 0.84]), m.thread, 0.006, 0.024);
  if (m.rich > 1) jewel(to, spot(f, 0, 0.9, 0.012), 0.03, 0.045, m);
}
