/**
 * Венец поверх капюшона: обруч, зубцы, рога, нимб. Форма зависит от качества.
 */
import { TAU } from '../../kit/math.js';
import { jewel } from './gems.js';
import { halo, horns, level } from './halo.js';
import { hoodAt } from './hood.js';
import { addPlate, cord } from './metal.js';
import { sheet } from './weave.js';

/* Зубцы по качеству: [угол, высота, полуширина, отгиб наружу] */
const SPIKES = {
  4: [
    [0, 0.2, 0.05, 0.02],
    [0.75, 0.13, 0.04, 0.04],
  ],
  5: [
    [0, 0.24, 0.052, 0.02],
    [0.6, 0.17, 0.04, 0.04],
    [1.2, 0.13, 0.036, 0.06],
  ],
  6: [
    [0, 0.3, 0.056, 0.02],
    [0.5, 0.2, 0.042, 0.04],
    [1.0, 0.24, 0.04, 0.07],
    [1.5, 0.16, 0.036, 0.08],
  ],
  7: [
    [0, 0.3, 0.06, 0.03],
    [0.48, 0.2, 0.042, 0.05],
  ],
  8: [
    [0, 0.36, 0.062, 0.02],
    [0.45, 0.24, 0.044, 0.05],
    [0.9, 0.3, 0.044, 0.08],
    [1.35, 0.36, 0.044, 0.13],
    [1.8, 0.26, 0.04, 0.13],
  ],
  9: [
    [0, 0.32, 0.064, 0.02],
    [0.5, 0.22, 0.044, 0.05],
    [1.0, 0.27, 0.044, 0.09],
  ],
  10: [
    [0, 0.4, 0.066, 0.02],
    [0.42, 0.26, 0.044, 0.05],
    [0.85, 0.33, 0.044, 0.09],
    [1.3, 0.24, 0.042, 0.1],
  ],
};

export function addCrown(F) {
  const { q } = F.mats;
  if (!q) return;
  const h = q > 3 ? 0.034 : 0.018,
    band = (u, v, k = 0) => hoodAt(u * TAU, level(u * TAU) + (v - 0.5) * 2 * h, 0.016 + 0.01 * Math.sin(v * Math.PI) + k);
  F.add('plate', sheet(band, { nu: 40, nv: 4, closed: true, thick: 0.012 }));
  for (const v of [0, 1])
    F.add(
      'trim',
      cord(
        Array.from({ length: 40 }, (_, i) => band(i / 40, v)),
        0.009,
        { closed: true, n: 56, seg: 5 },
      ),
    );
  for (const [a, tall, w, lean] of SPIKES[q] || []) for (const s of a ? [-1, 1] : [1]) spike(F, s * a, tall, w, lean);
  const brow = band(0, 0.5, 0.014);
  if (q > 1) jewel(F, brow, [0, 0.1, 1], q > 3 ? 0.034 : 0.02, { tall: 1.3 });
  if (q > 5)
    for (const a of [0.48, -0.48, 0.95, -0.95])
      jewel(F, band(a / TAU + (a < 0 ? 1 : 0), 0.5, 0.008), [Math.sin(a), 0, Math.cos(a)], 0.017);
  if (q > 3) drop(F, brow);
  if (q === 7) horns(F, 1);
  if (q === 10) horns(F, 0.62);
  if (q > 7) halo(F, q);
}

function spike(F, a, tall, w, lean) {
  const p = hoodAt(a, level(a) + 0.015, 0.03),
    x = Math.sin(a),
    z = Math.cos(a) * 0.7;
  addPlate(F, {
    spine: [
      p,
      [p[0] + x * lean * 0.7, p[1] + tall * 0.45, p[2] + z * lean * 0.7],
      [p[0] + x * lean * 0.6, p[1] + tall, p[2] - z * 0.05],
    ],
    side: [-Math.cos(a), 0, Math.sin(a)],
    out: [x, 0, z],
    width: v => w * Math.pow(1 - v, 0.75) * (0.72 + 0.75 * Math.sin(Math.min(1, v * 1.5) * Math.PI) ** 1.2 * (1 - v)),
    bulge: 0.012,
    ridge: 0.012,
    rim: 0.0065,
    segs: 16,
    small: tall < 0.25,
    thick: 0.012,
    nv: 7,
    dark: 0.8,
  });
  if (tall > 0.21)
    jewel(
      F,
      [p[0] + x * (lean * 0.45 + 0.022), p[1] + tall * 0.3, p[2] + z * lean * 0.45 + Math.cos(a) * 0.022],
      [x, 0.05, Math.cos(a)],
      w * 0.3,
      { tall: 1.7, sides: 6 },
    );
}

/* Подвеска на лбу */
function drop(F, p) {
  const o = {
    side: [1, 0, 0],
    width: v => 0.03 * Math.pow(1 - v, 0.6),
    bulge: 0.008,
    rim: 0.005,
    thick: 0.008,
    nv: 6,
    dark: 0.9,
  };
  addPlate(F, {
    ...o,
    spine: [
      [0, p[1] - 0.03, p[2] - 0.006],
      [0, p[1] - 0.08, p[2] + 0.004],
      [0, p[1] - 0.13, p[2] + 0.004],
    ],
  });
}
