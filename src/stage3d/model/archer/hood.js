/**
 * Капюшон с клювом: четыре опорные линии от лица к затылку, между ними плавная ткань. Подклад, кант, швы.
 */
import { addMesh } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { noise, pleat, step } from './curves.js';
import { stitch } from './details.js';
import { spot } from './maps.js';
import { cordProfile, rimProfile, surface, sweep } from './mesh.js';

const V = T.Vector3;

/* Линии [x, y, z] от края лица (первая точка) к шву на затылке: конек, верх щеки, щека, ворот */
const LINES = [
  [[0, 3.52, 0.57], [0, 3.71, 0.36], [0, 3.8, 0.1], [0, 3.74, -0.15], [0, 3.57, -0.36]],
  [[0.19, 3.69, 0.42], [0.26, 3.73, 0.27], [0.3, 3.75, 0.06], [0.22, 3.68, -0.2], [0, 3.47, -0.36]],
  [[0.29, 3.3, 0.34], [0.325, 3.32, 0.18], [0.315, 3.3, 0.0], [0.23, 3.26, -0.21], [0, 3.22, -0.28]],
  [[0.13, 2.99, 0.26], [0.2, 3.0, 0.16], [0.225, 3.02, 0.0], [0.17, 3.03, -0.15], [0, 3.04, -0.2]],
];

/* Кривые с отраженным хвостом: на затылке ткань переходит через шов без излома. Точки берутся один раз */
const STEPS = 200,
  SHARE = (LINES[0].length - 1) / (LINES[0].length * 2 - 3),
  CURVES = LINES.map(l => {
    const back = l.slice(1, -1).reverse().map(([x, y, z]) => [-x, y, z]);
    const c = new T.CatmullRomCurve3([...l, ...back].map(p => new V(...p)));
    return Array.from({ length: STEPS + 2 }, (_, i) => c.getPoint((i / STEPS) * SHARE));
  }),
  HEART = new V(0, 3.36, 0.02);

/* Складки: лучи от виска назад и вниз, сборка у ворота. К шву на затылке сходят на нет */
const folds = (p, k, q) => {
  const t = Math.abs(p),
    ray = pleat(k * 7.5 - t * 2.6 + noise(p * 2 + 4, k * 3) * 0.7) - 0.6,
    fine = pleat(k * 15 - t * 6 + noise(k * 5, p * 3) * 0.9) - 0.6,
    drape = pleat(t * 8.2 + 0.9) - 0.6,
    neck = pleat(t * 13 + k * 3 + noise(k * 4, p) * 0.8) - 0.6;
  return (
    (ray * 0.05 * step(0.1, 0.4, k) * step(0.1, 0.55, t) +
      fine * 0.02 * step(0.12, 0.3, k) * step(0.4, 0.75, t) +
      neck * 0.034 * step(0.55, 0.9, t) * step(0.05, 0.25, k) +
      noise(p * 5 + 9, k * 6) * (q ? 0.006 : 0.016)) *
      step(1, 0.84, k) +
    drape * 0.036 * step(0.55, 0.85, k) * step(0.15, 0.5, t)
  );
};

/* Место капюшона: p от -1 до 1 (0 - конек), k от 0 у лица до 1 на затылке */
export const hoodMap = q => (p, k, h = 0) => {
  const t = Math.abs(p),
    a = 1 - t,
    j = Math.min(1, Math.max(0, k)) * STEPS,
    i = Math.floor(j),
    c = CURVES.map(f => f[i].clone().lerp(f[i + 1], j - i)),
    o = c[0]
      .multiplyScalar(a * a * a)
      .addScaledVector(c[1], 3 * a * a * t)
      .addScaledVector(c[2], 3 * a * t * t)
      .addScaledVector(c[3], t * t * t);
  if (p < 0) o.x = -o.x;
  return o.addScaledVector(o.clone().sub(HEART).normalize(), h + folds(p, k, q));
};

export function buildHood(to, m) {
  const f = hoodMap(m.q),
    poor = m.q === 0,
    p = u => u * 2 - 1;
  addMesh(
    surface(46, 28, (u, v) => f(p(u), v), (u, v) => 0.95 + folds(p(u), v, m.q) * 22 - 0.35 * step(0.72, 1, Math.abs(p(u)))),
    m.cloth,
    to,
  );
  addMesh(surface(24, 8, (u, v) => f(p(u) * 0.98, 0.01 + v * 0.99, -0.03)), m.gloom, to);

  /* Кайма у лица: широкая полоса и кант по самому краю */
  const line = Array.from({ length: 45 }, (_, i) => spot(f, p(i / 44), 0.004, -0.01));
  addMesh(sweep(line, cordProfile(0.013, 0.02, 6)), poor ? m.coat : m.trim, to);
  if (!poor) {
    const band = (k0, k1, h) => (u, v) => f(p(u), k0 + v * (k1 - k0), h + Math.sin(v * Math.PI) * 0.008);
    addMesh(surface(44, 3, band(0.012, 0.13, 0.004)), m.coat, to);
    const second = Array.from({ length: 45 }, (_, i) => spot(f, p(i / 44), 0.135, 0.004));
    addMesh(sweep(second, rimProfile(0.007, 0.008)), m.trim, to);
  }
  const seam = k => Array.from({ length: 9 }, (_, i) => [-0.97 + (i / 8) * 1.94, k]);
  stitch(to, f, seam(poor ? 0.06 : 0.165), m.thread, 0.004, poor ? 0.034 : 0.022);
}
