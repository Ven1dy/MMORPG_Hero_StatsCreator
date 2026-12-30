/**
 * Капюшон и лицо в его тени: гладкая маска или пустота с глазами.
 */
import { TAU } from '../../kit/math.js';
import { around, folds, ragged } from './form.js';
import { cord } from './metal.js';
import { mix, step, table } from './numbers.js';
import { laceBand } from './ornament.js';
import { sheet } from './weave.js';

/* Капюшон по высоте: [y, полуширина, перед, зад, сдвиг, полупроем] */
const HOOD = table([
  [2.94, 0.27, 0.2, 0.24, 0, 0.25],
  [3.04, 0.235, 0.2, 0.225, 0.01, 0.42],
  [3.16, 0.25, 0.3, 0.24, 0.01, 0.58],
  [3.32, 0.278, 0.38, 0.27, 0.01, 0.6],
  [3.46, 0.272, 0.42, 0.285, 0.0, 0.43],
  [3.56, 0.236, 0.42, 0.28, -0.01, 0.15],
  [3.67, 0.16, 0.36, 0.24, -0.02, 0.03],
  [3.75, 0.075, 0.23, 0.17, -0.06, 0.004],
  [3.79, 0.004, 0.02, 0.03, -0.14, 0],
]);

/* Точка капюшона: a - угол от лица, k - отступ наружу */
export function hoodAt(a, y, k = 0) {
  const [w, f, b, z] = HOOD(y),
    c = Math.cos(a),
    d = mix(b, f, step(-0.5, 0.6, c));
  return around(a, y, w + k, d + k, z);
}

export function addHood(F) {
  const { q } = F.mats,
    worn = q === 0,
    low = worn ? 2.94 : 2.95;
  const f = (u, v) => {
    const y = mix(low, 3.79, 1 - Math.pow(1 - v, 1.35)),
      gap = HOOD(y)[4] + (worn ? 0.09 * ragged(u * 7, 4) * step(3.6, 3.4, y) : 0),
      a = gap + u * (TAU - 2 * gap),
      s = Math.sin(u * Math.PI),
      soft = 0.022 * (folds(a * 1 + y * 1.1, y, { n: 7, seed: 0.4 }) - 0.4) * step(0.1, 0.5, s) * step(3.7, 3.4, y),
      sag = 0.03 * Math.exp(-(((y - 3.12) / 0.07) ** 2)) * step(0.2, 0.7, s);
    return hoodAt(a, y, soft + sag);
  };
  const shade = (u, v, p) => {
    const s = Math.sin(u * Math.PI);
    return (
      mix(0.5, 1.08, step(2.98, 3.25, p.y)) *
      mix(1, mix(0.6, 1.05, folds(u * TAU + p.y * 1.1, p.y, { n: 7, seed: 0.4 })), step(0.1, 0.5, s))
    );
  };
  F.add('cloth', sheet(f, { nu: 54, nv: 26, shade }));
  brim(F, f, q);
  face(F, q);
}

/* Отворот по краю проема: валик ткани и шнур */
function brim(F, f, q) {
  const line = [];
  for (let i = 1; i < 28; i++) line.push(f(0, i / 29));
  for (let i = 27; i > 0; i--) line.push(f(1, i / 29));
  F.add('cloth', cord(line, 0.021, { n: 60, seg: 6 }), 0.95);
  if (!q) return;
  const w = 0.055,
    side = e => (u, v) => {
      const p = f(e ? 1 - v * w : v * w, mix(0.03, 0.93, u)),
        l = Math.hypot(p[0], p[2]) || 1;
      return [p[0] * (1 + 0.01 / l), p[1], p[2] * (1 + 0.01 / l)];
    };
  for (const e of [0, 1]) {
    F.add('lining', sheet(side(e), { nu: 24, nv: 2, raise: 0.004, out: 'axis' }));
    if (q > 3) laceBand(F, side(e), 28, { raise: 0.008, out: 'axis' });
    F.add(
      'trim',
      cord(
        Array.from({ length: 24 }, (_, i) => side(e)(i / 23, 1)),
        0.007,
        { n: 40, seg: 5 },
      ),
    );
  }
  F.add(
    'trim',
    cord(
      line.map(p => [p[0] * 0.99, p[1], p[2] + 0.017]),
      q > 3 ? 0.01 : 0.007,
      { n: 60, seg: 5 },
    ),
  );
}

/* Лицо: до качества 3 пустота, дальше маска со скулами, носом и прорезями глаз */
function face(F, q) {
  const masked = q > 2,
    bump = (x, y, sx, sy) => Math.exp(-((x / sx) ** 2) - (y / sy) ** 2);
  const f = (u, v, k = 0) => {
    const a = mix(-1.35, 1.35, u),
      y = mix(3.07, 3.59, v),
      h = (y - 3.36) / 0.29,
      r = Math.sqrt(Math.max(0.02, 1 - h * h * (h < 0 ? 0.86 : 0.75))),
      x = Math.abs(a),
      jaw = h < 0 ? 1 + 0.12 * h : 1,
      form = masked
        ? 0.032 * bump(x, y - 3.31, 0.13, 0.09) +
          0.018 * bump(x - 0.36, y - 3.435, 0.3, 0.025) -
          0.03 * bump(x - 0.4, y - 3.375, 0.2, 0.035) +
          0.014 * bump(x - 0.6, y - 3.28, 0.25, 0.05) -
          0.012 * bump(x, y - 3.2, 0.3, 0.016) +
          0.02 * bump(x, y - 3.13, 0.25, 0.04)
        : 0;
    return around(a, y, 0.212 * r * jaw + form + k, 0.232 * r + form + k, 0.06);
  };
  F.add(
    masked ? 'plate' : 'dark',
    sheet(f, { nu: 34, nv: 26, shade: (u, v) => mix(1.9, 0.9, Math.abs(u * 2 - 1)) * mix(1, 0.7, step(0.7, 1, v)) }),
  );
  if (masked) {
    const seam = Array.from({ length: 16 }, (_, i) => f(0.5, mix(0.68, 0.97, i / 15), 0.004));
    F.add(
      'trim',
      cord(seam, t => mix(0.006, 0.012, t), { n: 20, seg: 5 }),
    );
    /* слезная линия от глаза к скуле */
    for (const s of [-1, 1]) {
      const tear = Array.from({ length: 12 }, (_, i) =>
        f(0.5 + s * (0.13 + 0.05 * (i / 11) ** 2), 0.53 - 0.19 * (i / 11), 0.002),
      );
      F.add(
        'trim',
        cord(tear, t => 0.0055 * (1 - t * 0.75), { n: 16, seg: 5 }),
      );
    }
  }
  for (const s of [-1, 1]) {
    const eye = (u, v) => {
      const x = mix(0.055, 0.215, u),
        open = 0.036 * Math.pow(Math.sin(Math.min(1, u * 0.92 + 0.05) * Math.PI), 0.8);
      return f(0.5 + s * x, 0.572 + 0.05 * u + (v - 0.5) * open * 1.7, 0.006);
    };
    F.add('eyes', sheet(eye, { nu: 12, nv: 4, out: [0, 0, 1] }));
  }
}
