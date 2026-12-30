/**
 * Пояс: кожа с накладками, пряжка с камнем, книга на цепочке, колбы.
 */
import { TAU } from '../../kit/math.js';
import { waist } from './belt-hang.js';
import { book } from './book.js';
import { flasks } from './flasks.js';
import { jewel } from './gems.js';
import { addPlate, cord } from './metal.js';
import { laceBand } from './ornament.js';
import { sheet } from './weave.js';

export function addBelt(F) {
  const { q } = F.mats;
  if (!q) return rope(F);
  const h = q > 3 ? 0.062 : 0.045,
    mid = a => 2.085 - 0.03 * Math.max(0, Math.cos(a)) ** 3,
    f = (u, v) => waist(u * TAU, mid(u * TAU) + (v - 0.5) * 2 * h, 0.008 * Math.sin(v * Math.PI));
  F.add('leather', sheet(f, { nu: 52, nv: 3, closed: true, thick: 0.016 }));
  for (const v of [0, 1])
    F.add(
      'trim',
      cord(
        Array.from({ length: 48 }, (_, i) => f(i / 48, v)),
        q > 3 ? 0.011 : 0.007,
        { closed: true, n: 56, seg: 5 },
      ),
    );
  if (q > 3) laceBand(F, f, 60, { raise: 0.004 });
  buckle(F, q, mid(0));
  if (q > 5)
    for (const s of [-1, 1])
      for (const a of [0.62, 1.05, 1.5]) {
        const p = waist(s * a, mid(a), 0.014);
        jewel(F, p, [Math.sin(s * a), 0, Math.cos(a)], 0.024, { tall: 1.2 });
      }
  if (q > 1) book(F, q);
  if (q > 1) flasks(F, q);
}

/* Качество 0: веревка в два оборота с узлом */
function rope(F) {
  for (const k of [0, 1])
    F.add(
      'leather',
      cord(
        Array.from({ length: 40 }, (_, i) => waist((i / 40) * TAU, 2.075 + k * 0.032 + 0.012 * Math.sin(i * 0.9 + k), 0)),
        t => 0.017 + 0.003 * Math.sin(t * 420),
        { closed: true, n: 160, seg: 6 },
      ),
    );
  const p = waist(0.35, 2.09, 0.03);
  for (const d of [-1, 1])
    F.add(
      'leather',
      cord(
        [
          [p[0], p[1] + 0.02, p[2]],
          [p[0] + d * 0.03, p[1] - 0.03, p[2] + 0.02],
          [p[0] + d * 0.035, p[1] - 0.2, p[2] + 0.03],
          [p[0] + d * 0.05, p[1] - 0.36 - d * 0.05, p[2] + 0.04],
        ],
        t => 0.015 * (t > 0.96 ? 1.5 : 1),
        { n: 26, seg: 6 },
      ),
    );
}

function buckle(F, q, y) {
  const p = waist(0, y, 0.022),
    z = p[2],
    k = q > 6 ? 1.35 : q > 3 ? 1.1 : 0.75;
  for (const s of [-1, 1])
    addPlate(F, {
      spine: [
        [s * 0.01, y, z + 0.006],
        [s * 0.09 * k, y + 0.012, z - 0.003],
        [s * 0.17 * k, y + 0.03 * k, z - 0.028],
      ],
      side: [0, 1, 0],
      width: v => 0.066 * k * Math.pow(1 - v, 0.65) * (0.85 + 0.35 * Math.sin(v * 5)),
      bulge: 0.018,
      rim: 0.008,
      dark: 0.9,
      nv: 9,
    });
  if (q > 3)
    addPlate(F, {
      spine: [
        [0, y - 0.02, z],
        [0, y - 0.11 * k, z + 0.012],
        [0, y - 0.2 * k, z + 0.02],
      ],
      side: [1, 0, 0],
      width: v => 0.055 * k * Math.pow(1 - v, 0.7),
      bulge: 0.014,
      rim: 0.007,
      dark: 0.9,
      nv: 8,
    });
  jewel(F, [0, y, z + 0.02], [0, 0, 1], 0.036 * k, { tall: q > 6 ? 1.2 : 1 });
}
