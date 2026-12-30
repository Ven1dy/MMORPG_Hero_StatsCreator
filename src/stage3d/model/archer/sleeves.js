/**
 * Рукава куртки: кожа со складками у локтя, налокотник, ремень на плече.
 */
import { addMesh } from '../../kit/shapes.js';
import { SIDES } from '../rig.js';
import { noise, pleat, step } from './curves.js';
import { buckle, strap } from './details.js';
import { arm, spot } from './maps.js';
import { surface } from './mesh.js';
import { addPlate, leafWidth } from './plate.js';

const TAU = Math.PI * 2;

export function buildSleeves(to, m) {
  for (const [k, side] of SIDES) {
    const f = arm(k, side),
      fold = (a, y) =>
        (pleat(y * 7 + Math.sin(a + side) * 0.9 + noise(a * 1.5, y * 3 + side) * 0.7) - 0.55) *
          0.022 * (0.35 + step(1.7, 2.6, y) * step(3.9, 3.2, y)) +
        noise(a * 3, y * 4) * 0.005,
      y = v => 0.35 + v * 3.35;
    addMesh(
      surface(18, 28, (u, v) => f(u * TAU + Math.PI, y(v), 0.021 + fold(u * TAU + Math.PI, y(v))), (u, v) => 0.86 + fold(u * TAU + Math.PI, y(v)) * 16),
      m.hide,
      to,
    );
    /* Стеганая накладка снаружи плеча */
    addPlate(to, f, { y0: 1.25, y1: 2.75, half: leafWidth(1.0, 0.3, 0.7), mid: () => 0.9, th: 0.016, h: 0.05 }, { face: m.coat, trim: m.q > 1 ? m.trim : m.strap }, { rim: 0.008, vein: m.rich > 1 ? 3 : 0 });
    const loop = Array.from({ length: 8 }, (_, i) => [(i / 8) * TAU, 2.42 + 0.06 * Math.sin((i / 8) * TAU)]);
    strap(to, f, loop, 0.024, m, { h: 0.048, closed: true, n: 18 });
    buckle(to, spot(f, 0.45, 2.44, 0.06), 0.026, 0.032, m.trim);
    if (m.q > 1)
      addPlate(to, f, { y0: 2.62, y1: 3.42, half: leafWidth(0.95, 0.5, 0.25, 0.8), mid: () => 1.9, th: 0.018, ridge: 0.03, h: 0.055 }, { face: m.metal, trim: m.trim }, { rim: 0.008 });
  }
}
