/**
 * Украшения скакуна по ступеням качества: налобник, нагрудник, латы крупа, камни, руны и шипы.
 */
import { T } from '../kit/three.js';
import { mix, slopeAt } from './mount-forms.js';
import { cast, cord, hem, shell } from './mount-shell.js';
import { spike, stud } from './mount-stud.js';
import { around } from './mount-tack.js';

/* Налобник по линии носа. ray - из bridle() */
export function champron(bag, f, ray, q, k, { z0 = 0.09, z1 = 0.68, spikeLength = 0.24, gemAt = 0.2 } = {}) {
  const s = shell(bag, f, (u, v) => ray((u * 2 - 1) * mix(0.86, 0.6, v) * (1 - 0.35 * Math.max(0, v - 0.75) * 4), mix(z0, z1, v)), 6, 7, k.g > 2 ? q.dark : q.steel, {
    off: (u, v) => 0.02 + 0.016 * (1 - Math.abs(u * 2 - 1)),
    L: 0.45,
  });
  hem(bag, s, q.trim, 0.011);
  cord(bag, Array.from({ length: 8 }, (_, i) => s.at(3, i)), k.g > 2 ? q.lit : q.trim, 0.009);
  const on = (a, z, off) => {
    const e = cast(f, ...ray(a, z), off, 0.45);
    return [e, slopeAt(f, e)];
  };
  stud(bag, q, ...on(0, gemAt, 0.045), 0.042 + k.g * 0.004, 1.35);
  if (k.g > 2) {
    const [p, n] = on(0, gemAt - 0.07, 0.03);
    spike(bag, q.trim, p, [n[0], n[1], n[2] + 0.15], spikeLength, 0.034);
    for (const x of [1, -1]) for (const z of [0.12, 0.42]) {
      const [a, b] = on(x * 0.8, z, 0.02);
      spike(bag, q.trim, a, [b[0], b[1] + 0.3, b[2] - 0.4], 0.1, 0.018);
    }
  }
}

/* Нагрудник: щит спереди груди. y0 верх, y1 острый низ */
export function peytral(bag, f, q, k, { z = 0.5, y0 = 1.8, y1 = 1.4, w = 0.62 } = {}) {
  const s = shell(
    bag,
    f,
    (u, v) => {
      const a = (u * 2 - 1) * w * (1 - 0.12 * v),
        low = mix(y1, mix(y1, y0, 0.55), 1 - Math.cos((u * 2 - 1) * 1.5708));
      return [[0, mix(y0 + 0.09 * (u * 2 - 1) ** 2, low, v), z], [Math.sin(a), 0, Math.cos(a)]];
    },
    12,
    4,
    k.g > 2 ? q.dark : q.steel,
    { off: u => 0.036 + 0.02 * (1 - Math.abs(u * 2 - 1)) },
  );
  hem(bag, s, q.trim, 0.017);
  if (k.g > 1) cord(bag, Array.from({ length: 13 }, (_, i) => s.at(i, 3)), k.g > 2 ? q.lit : q.trim, 0.01);
  const p = s.at(6, 1);
  stud(bag, q, [p[0], p[1] - 0.03, p[2] + 0.02], slopeAt(f, p), 0.062 + k.g * 0.006, 1.2);
  if (k.g > 2) for (const i of [2, 4, 8, 10]) spike(bag, q.trim, s.at(i, 1), slopeAt(f, s.at(i, 1)), 0.13, 0.026);
}

/* Латы крупа за седлом */
export function crupper(bag, f, q, k, { y = 1.55, z0 = -0.5, z1 = -1.02, drop = 1.0 } = {}) {
  const s = shell(bag, f, (u, v) => around((u * 2 - 1) * drop * (1 - 0.3 * v * v), y, mix(z0, z1, v), -0.15 * v), 10, 5, k.g > 2 ? q.dark : q.steel, {
    off: u => 0.026 + 0.012 * (1 - Math.abs(u * 2 - 1)),
  });
  hem(bag, s, q.trim, 0.017);
  for (const i of [2, 8]) cord(bag, Array.from({ length: 6 }, (_, j) => s.at(i, j)), k.g > 2 ? q.lit : q.trim, 0.01);
  for (const i of [1, 9]) stud(bag, q, s.at(i, 2), slopeAt(f, s.at(i, 2)), 0.05);
  if (k.g > 2) for (const j of [1, 3]) for (const i of [3, 7]) spike(bag, q.trim, s.at(i, j), slopeAt(f, s.at(i, j)), 0.14, 0.028, [0, 0.03, -0.05]);
}

/* Шипы по гребню шеи */
export function crestSpikes(bag, q, line, n = 5, l = 0.17) {
  const c = new T.CatmullRomCurve3(line.map(p => new T.Vector3(...p)));
  for (let i = 0; i < n; i++) {
    const t = mix(0.22, 0.84, i / (n - 1)),
      p = c.getPoint(t),
      d = c.getTangent(t);
    spike(bag, q.trim, [0, p.y, p.z], [0, d.z, -d.y], l * (0.8 + 0.3 * Math.sin(Math.PI * t)), 0.032, [0, 0, -0.05]);
  }
}
