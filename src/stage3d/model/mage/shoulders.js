/**
 * Наплечники мага: слои выгнутых крыльев, загнутых вверх, нижние лепестки на руке, кристаллы.
 */
import { SIDES } from '../rig.js';
import { armAxis, onArm } from './form.js';
import { jewel } from './gems.js';
import { addPlate, cord } from './metal.js';
import { mix, step } from './numbers.js';
import { wrap } from './shoulder-wrap.js';
import { cluster, floating } from './shoulder-crystals.js';
import { sheet } from './weave.js';

/* Крылья по качеству: [сдвиг вниз, вынос, подъем конца, полуширина] от нижнего к верхнему */
const WINGS = {
  2: [[0.075, 0.02, 0.02, 0.2]],
  3: [
    [0.13, 0.04, -0.02, 0.21],
    [0.065, 0, 0.06, 0.19],
  ],
  4: [
    [0.12, 0.05, 0.02, 0.22],
    [0.045, 0.01, 0.12, 0.2],
  ],
  5: [
    [0.12, 0.07, 0.03, 0.23],
    [0.035, 0.02, 0.18, 0.2],
  ],
  6: [
    [0.13, 0.07, 0.0, 0.24],
    [0.06, 0.06, 0.1, 0.22],
    [0, 0.01, 0.2, 0.18],
  ],
  7: [
    [0.14, 0.09, 0.04, 0.25],
    [0.06, 0.09, 0.2, 0.22],
    [0, 0.03, 0.36, 0.17],
  ],
  8: [
    [0.14, 0.14, 0.02, 0.25],
    [0.06, 0.18, 0.12, 0.22],
    [0, 0.14, 0.26, 0.18],
  ],
  9: [
    [0.15, 0.1, 0.06, 0.26],
    [0.07, 0.12, 0.22, 0.23],
    [0, 0.07, 0.4, 0.19],
  ],
  10: [
    [0.16, 0.13, 0.04, 0.27],
    [0.08, 0.17, 0.2, 0.24],
    [0.01, 0.13, 0.4, 0.2],
  ],
};

export function addShoulders(F) {
  const { q } = F.mats;
  for (const [side, s] of SIDES) {
    if (q < 2) {
      wrap(F, armAxis(side), q, s);
      continue;
    }
    const rows = WINGS[q];
    rows.forEach((w, i) => wing(F, s, w, i === rows.length - 1, i));
    if (q > 3) petals(F, armAxis(side), s, q);
    if (q > 4) cluster(F, s, q);
    if (q > 6) floating(F, s, q);
  }
}

/* Крыло: от шеи через плечо наружу и вверх */
function wing(F, s, [down, out, rise, half], top, i) {
  const { q } = F.mats,
    y = 3.0 - down,
    e = 0.68 + out;
  const f = addPlate(F, {
    shade: i === 0 && q > 5 ? 0.6 : 1,
    spine: [
      [s * 0.27, y - 0.0, -0.01],
      [s * 0.42, y + 0.045, -0.01],
      [s * 0.58, y + 0.035, -0.01],
      [s * e, y + 0.02 + rise * 0.25, -0.015],
      [s * (e + 0.1), y + 0.04 + rise * 0.65, -0.03],
      [s * (e + 0.09 + rise * 0.1), y + 0.05 + rise, -0.06],
    ],
    side: [0, 0, 1],
    out: [0, 1, 0],
    width: v =>
      half * (0.72 + 0.5 * Math.sin(Math.min(1, v * 1.7) * Math.PI * 0.5)) * Math.pow(1 - step(0.45, 1, v), 0.8) + 0.002,
    bulge: 0.075,
    ridge: q > 3 ? 0.022 : 0,
    curl: 0.34,
    rim: q > 3 ? 0.013 : 0.01,
    thick: 0.02,
    nv: 16,
    dark: 0.5,
  });
  /* прожилки к концу крыла */
  if (q > 3)
    for (const d of [-1, 1]) {
      const vein = Array.from({ length: 9 }, (_, k) => {
        const v = mix(0.12, 0.82, k / 8),
          p = f(0.5 + d * mix(0.3, 0.1, k / 8), v);
        return [p[0], p[1] + 0.005, p[2]];
      });
      F.add(
        'trim',
        cord(vein, t => 0.009 * (1 - t * 0.6), { n: 16, seg: 4 }),
      );
    }
  if (!top || q < 3) return;
  const at = f(0.5, 0.4),
    r = q > 6 ? 0.045 : 0.034;
  jewel(F, [at[0], at[1] + 0.012, at[2]], [s * 0.35, 1, 0.3], r, { tall: 1.3, up: [s, 0, 0] });
  const face = f(0.93, 0.36);
  if (q > 5) jewel(F, [face[0], face[1], face[2] + 0.02], [s * 0.2, 0.25, 1], r * 0.8, { tall: 1.25 });
}

/* Лепестки вокруг плеча под крыльями */
function petals(F, at, s, q) {
  const n = q > 6 ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const t0 = 0.08 + i * 0.085,
      f = (u, v) => {
        const x = u * 2 - 1,
          a = s * Math.PI * 0.5 + x * 1.5,
          t = t0 + v * (0.12 - 0.05 * Math.abs(x) ** 1.5),
          p = onArm(at, t, a, 0.195 + 0.035 * v + 0.012 * (n - i) + 0.012 * Math.sin(v * Math.PI));
        return [p.x, p.y, p.z];
      };
    F.add('plate', sheet(f, { nu: 18, nv: 4, thick: 0.014, shade: (u, v) => mix(0.45, 1.05, v) }));
    F.add(
      'trim',
      cord(
        Array.from({ length: 23 }, (_, k) => f(k / 22, 1)),
        0.01,
        { n: 26, seg: 5 },
      ),
    );
  }
}
