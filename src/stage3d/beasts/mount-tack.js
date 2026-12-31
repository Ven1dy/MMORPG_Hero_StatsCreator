/**
 * Снаряжение скакуна: чепрак, седло со стременами, подпруга, нагрудный ремень, уздечка с поводом.
 */
import { T } from '../kit/three.js';
import { matrixAt, strand } from './mount-bag.js';
import { mix, outside, placeOf, ramp, slopeAt } from './mount-forms.js';
import { stud } from './mount-stud.js';
import { cast, cord, hem, shell } from './mount-shell.js';

/* Луч вокруг туловища: угол от верха спины, y - ось тела, z - место вдоль спины */
export const around = (a, y, z, lean = 0) => [[0, y, z], [Math.sin(a), Math.cos(a), lean]];

/* Чепрак и седло. b: y - ось тела, z0 и z1 - перед и зад чепрака, drop - угол свеса */
export function saddle(bag, f, q, k, { y = 1.62, z0 = 0.36, z1 = -0.42, drop = 1.62, foot = 1.02, wide = 0.47 } = {}) {
  const tip = v => drop - 0.16 * Math.sin(v * Math.PI),
    cloth = shell(bag, f, (u, v) => around((u * 2 - 1) * tip(v), y, mix(z0, z1, v) + 0.05 * Math.sin(v * 9 + u * 3) * 0.3), 12, 4, q.cloth, { off: 0.026 });
  hem(bag, cloth, q.trim, 0.016);
  if (k.g > 1) {
    const inner = shell(bag, f, (u, v) => around((u * 2 - 1) * (tip(v) - 0.09), y, mix(z0 - 0.06, z1 + 0.06, v)), 12, 1, q.cloth, { off: 0.03 });
    hem(bag, inner, q.lit, 0.007, ['left', 'right', 'top', 'bottom']);
  }
  if (k.g) for (const i of [2, 10]) stud(bag, q, cloth.at(i, 3), slopeAt(f, cloth.at(i, 3)), 0.036);
  const m = z0 - 0.09,
    e = z1 + 0.14,
    seat = shell(
      bag,
      f,
      (u, v) => around((u * 2 - 1) * mix(0.72, 1.16, Math.sin(Math.PI * v) ** 1.5), y, mix(m, e, v)),
      8,
      6,
      q.wrap,
      {
        off: (u, v) => {
          const c = 1 - Math.abs(u * 2 - 1) ** 2.4;
          return 0.045 + c * (0.1 * ramp(0.28, 0, v) + 0.15 * ramp(0.62, 1, v) + 0.03);
        },
      },
    );
  cord(bag, seat.top, q.trim, 0.024);
  cord(bag, seat.bottom, q.trim, 0.024);
  for (const s of [1, -1]) {
    const x = s * wide,
      z = mix(m, e, 0.42);
    const hang = [[s * (wide - 0.12), y + 0.2, z], [x - s * 0.03, y + 0.02, z], [x, y - 0.16, z], [x + s * 0.015, foot + 0.17, z]].map(p => outside(f, p, 0.05));
    strand(bag, hang, q.wrap, () => ({ r: 0.028, w: 0.012 }), { n: 5, up: [1, 0, 0], grain: 0 });
    bag.form(new T.TorusGeometry(0.08, 0.016, 4, 10), q.trim, matrixAt([x + s * 0.015, foot + 0.09, z], [0, 0, 0], [0.9, 1.1, 1.6]));
    bag.form(new T.BoxGeometry(0.15, 0.022, 0.1), q.trim, matrixAt([x + s * 0.015, foot + 0.012, z]));
  }
  shell(bag, f, (u, v) => around(mix(1.45, 2 * Math.PI - 1.45, v), y, m - 0.12 + u * 0.09), 1, 12, q.wrap, { off: 0.014 });
}

/* Нагрудный ремень вокруг груди: y0 спереди, y1 у седла */
export function breastStrap(bag, f, q, { z = 0.4, y0 = 1.72, y1 = 1.86, w = 0.075, reach = 1.75 } = {}) {
  shell(
    bag,
    f,
    (u, v) => {
      const a = mix(-reach, reach, v);
      return [[0, mix(y0, y1, (Math.abs(a) / reach) ** 2) + (0.5 - u) * w, z], [Math.sin(a), 0, Math.cos(a)]];
    },
    1,
    16,
    q.wrap,
    { off: 0.018 },
  );
}

/* Луч вокруг головы: угол от лба, z - место вдоль носа, axis - ось морды */
export function headRay(at, axis = -0.05) {
  const put = placeOf(at),
    o = put([0, 0, 0]);
  return (a, z) => [put([0, axis, z]), put([Math.sin(a), Math.cos(a), 0]).map((v, i) => v - o[i])];
}

/* Уздечка. at - место головы { c, a }, b - размеры по длине носа */
export function bridle(bag, f, at, q, { nose = 0.56, brow = 0.13, back = -0.03, bit = 0.75, axis = -0.05, rein = [0.17, 2.0, 0.26] } = {}) {
  const ray = headRay(at, axis),
    ring = (z0, z1, w, a0, a1, n, L = 0.45) => shell(bag, f, (u, v) => ray(mix(a0, a1, v), mix(z0, z1, Math.abs(v * 2 - 1)) + (u - 0.5) * w), 1, n, q.wrap, { off: 0.012, L });
  ring(nose, nose + 0.02, 0.045, -Math.PI, Math.PI, 14, 0.24);
  ring(brow, brow - 0.01, 0.036, -1.5, 1.5, 8);
  ring(back, back + 0.05, 0.036, -1.7, 1.7, 8);
  for (const s of [1, -1]) {
    shell(bag, f, (u, v) => ray(s * (mix(1.4, 1.62, v) + (u - 0.5) * 0.24), mix(back + 0.03, bit, v)), 1, 7, q.wrap, { off: 0.013, L: 0.45 });
    const a = cast(f, ...ray(s * 1.72, bit), 0.02, 0.45);
    bag.form(new T.TorusGeometry(0.036, 0.009, 4, 10), q.trim, matrixAt(a, [0, Math.PI / 2, 0]));
    const end = [rein[0] * s, rein[1], rein[2]],
      line = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1].map(t => {
        const p = a.map((v, i) => mix(v, end[i], t));
        p[1] -= 0.07 * Math.sin(Math.PI * t);
        p[0] += s * 0.05 * Math.sin(Math.PI * t);
        return outside(f, p, 0.04);
      });
    strand(bag, line, q.wrap, () => ({ r: 0.012 }), { n: 14, sides: 3, grain: 0 });
  }
  return ray;
}
