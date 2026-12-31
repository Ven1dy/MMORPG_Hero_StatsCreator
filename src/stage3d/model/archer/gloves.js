/**
 * Перчатки: кожаный кулак вокруг древка поверх кисти тела, раструб, щиток на тыльной стороне.
 */
import { addMesh } from '../../kit/shapes.js';
import { grip } from '../body-hands.js';
import { RIG, SIDES } from '../rig.js';
import { blend, blob, chain } from '../sculpt-forms.js';
import { sculpt } from '../sculpt.js';
import { ring } from './bracers.js';
import { step } from './curves.js';
import { jewel } from './details.js';
import { arm, spot, trace } from './maps.js';
import { surface, sweep, rimProfile } from './mesh.js';
import { addPlate, leafWidth } from './plate.js';

const TAU = Math.PI * 2,
  fists = {};

/* Кулак толще кисти тела на 0,005: пальцы обходят древко */
function fist(k) {
  if (fists[k]) return fists[k];
  const g = grip('a', k),
    w = RIG.wrist[k],
    turn = (deg, y, r, size) => {
      const a = (deg * Math.PI) / 180,
        p = g.at.clone().addScaledVector(g.inner, -Math.cos(a) * r).addScaledVector(g.up, y).addScaledVector(g.front, Math.sin(a) * r);
      return [p.x, p.y, p.z, size + 0.005];
    },
    forms = [0.066, 0.023, -0.02, -0.06].flatMap((y, i) => {
      const s = [0.0225, 0.0235, 0.0225, 0.0195][i];
      return [
        ...chain([[...w, 0.068], turn(-35, y * 0.75, 0.078, 0.034), turn(22, y, 0.088, s + 0.008)], 0.022),
        ...chain([turn(22, y, 0.088, s + 0.006), turn(88, y, 0.082, s + 0.002), turn(150, y * 0.92, 0.079, s), turn(208, y * 0.92, 0.075, s - 0.003)], 0.005),
      ];
    });
  forms.push(blob(turn(-62, 0, 0.075, 0).slice(0, 3), [0.052, 0.086, 0.056], 0.03));
  forms.push(...chain([turn(-80, 0.03, 0.085, 0.036), turn(-120, 0.082, 0.086, 0.031), turn(-172, 0.098, 0.08, 0.026), turn(-222, 0.09, 0.077, 0.021)], 0.012));
  /* Бороздки между пальцами и на суставах: только с лицевой стороны кулака */
  const [x, y, z] = RIG.fist[k],
    grooves = (X, Y, Z) => {
      const a = X - g.at.x,
        b = Y - g.at.y,
        c = Z - g.at.z,
        up = a * g.up.x + b * g.up.y + c * g.up.z,
        front = a * g.front.x + b * g.front.y + c * g.front.z;
      let d = 0;
      for (const q of [0.0445, 0.0015, -0.04]) d += Math.exp(-(((up - q) / 0.0075) ** 2));
      return 0.013 * d * step(-0.02, 0.05, front) * step(0.09, 0.07, Math.abs(up));
    };
  return (fists[k] = sculpt(blend(forms, grooves), [x - 0.24, y - 0.24, z - 0.3, x + 0.24, y + 0.3, z + 0.26], 0.0122));
}

/* Вылепить кулаки заранее, каждый отдельным шагом сборки: это самая долгая часть перчаток */
export const moldFists = SIDES.map(([k]) => () => void fist(k));

export function buildGloves(to, m) {
  for (const [k, side] of SIDES) {
    const f = arm(k, side);
    addMesh(fist(k), m.leather, to);
    addMesh(surface(20, 2, (u, v) => f(u * TAU, 4.86 + v * 0.3, 0.034 - v * 0.012)), m.coat, to);
    addMesh(sweep(trace(f, ring(5.16), 0.022, 20, true), rimProfile(0.007, 0.007), { closed: true }), m.q > 1 ? m.trim : m.strap, to);
    if (m.q < 2) continue;
    addPlate(to, f, { y0: 4.98, y1: 6, half: leafWidth(0.62, 0.35, 0.7, 0.8), mid: () => 1.35, th: 0.01, ridge: 0.016, h: 0.03 }, m, { rim: 0.006, vein: m.rich > 1 ? 2 : 0 });
    if (m.rich > 1) jewel(to, spot(f, 1.35, 5.34, 0.052), 0.014, 0.02, m);
  }
}
