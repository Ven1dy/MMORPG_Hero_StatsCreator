/**
 * Приталенная куртка: кожа по корпусу со складками у талии, швы, застежка, высокий ворот.
 */
import { addMesh } from '../../kit/shapes.js';
import { noise, pleat, step } from './curves.js';
import { stitch } from './details.js';
import { spot, torso, trace } from './maps.js';
import { rimProfile, surface, sweep } from './mesh.js';

const TAU = Math.PI * 2;

/* Складки собираются над ремнем и у подмышек */
const folds = (a, y, q) =>
  (pleat(y * 19 + Math.sin(a * 2) * 1.3 + noise(a * 2, y * 6)) - 0.55) * 0.02 * step(2.42, 2.2, y) * (0.4 + Math.abs(Math.sin(a))) +
  (pleat(a * 6 + y * 5) - 0.6) * 0.012 * step(2.5, 2.8, y) * Math.abs(Math.sin(a)) +
  noise(a * 3, y * 9) * (q ? 0.004 : 0.01);

export function buildJacket(to, m) {
  const y = v => 1.9 + v * 1.16,
    a = u => (u - 0.5) * TAU,
    f = (x, h, k = 0) => torso(x, h, 0.026 + folds(x, h, m.q) + k);
  addMesh(
    surface(40, 26, (u, v) => f(a(u), y(v)), (u, v) => 0.88 + folds(a(u), y(v), m.q) * 18 - 0.25 * step(0.45, 0, v)),
    m.hide,
    to,
  );
  /* Крашеные бока и спинка: накладные полотна с кантом, между ними темная кожа */
  for (const s of [-1, 1]) {
    const x0 = h => 0.5 + 0.35 * step(2.75, 2.15, h),
      x1 = h => 2.62 - 0.25 * step(2.75, 2.15, h),
      side = (u, v) => {
        const h = 1.96 + v * 0.92;
        return f(s * (x0(h) + (x1(h) - x0(h)) * u), h, 0.012 * Math.min(1, 9 * Math.min(u, 1 - u)));
      };
    addMesh(surface(12, 14, side, (u, v) => 0.95 + folds(s * (x0(2.4) + 1.6 * u), 1.96 + v * 0.92, m.q) * 18), m.coat, to);
    for (const x of [x0, x1]) {
      const pts = Array.from({ length: 9 }, (_, i) => [s * x(1.96 + i * 0.115), 1.96 + i * 0.115]);
      if (m.q > 1) addMesh(sweep(trace(f, pts, 0.006, 20), rimProfile(0.008, 0.008)), m.trim, to);
      stitch(to, f, pts.map(p => [p[0] + s * (x === x0 ? 0.07 : -0.07), p[1]]), m.thread, 0.015, m.q ? 0.02 : 0.032);
    }
  }
  /* Застежка по центру: планка и петли */
  addMesh(surface(2, 14, (u, v) => torso((u - 0.5) * 0.17, 1.94 + v * 0.82, 0.044)), m.strap, to);
  for (let i = 0; i < 5; i++) {
    const h = 2.06 + i * 0.075,
      loop = [-0.2, -0.07, 0.07, 0.2].map(x => [x, h + 0.012 * Math.cos(x * 9)]);
    addMesh(sweep(trace(torso, loop, 0.05, 10), rimProfile(0.008, 0.007)), m.thread, to);
  }
  /* Ворот-стойка под капюшоном */
  const neck = (x, v, h = 0) => {
    const p = torso(x, 2.99 + v * 0.11, 0.05 + v * 0.02 + h);
    p.y -= 0.03 * v * Math.cos(x);
    return p;
  };
  addMesh(surface(26, 2, (u, v) => neck(0.25 + u * (TAU - 0.5), v)), m.coat, to);
  addMesh(sweep(Array.from({ length: 41 }, (_, i) => spot(neck, 0.25 + (i / 40) * (TAU - 0.5), 1)), rimProfile(0.009)), m.trim, to);
}
