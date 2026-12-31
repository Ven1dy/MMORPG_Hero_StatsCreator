/**
 * Шкура бурого медведя: стоит на четырех лапах, горб на лопатках, голова ниже холки. Строится один раз и запоминается.
 */
import { T } from '../kit/three.js';
import { blend, blob, bone } from '../model/sculpt-forms.js';
import { sculpt } from '../model/sculpt.js';
import { egg, pair, paw, slab } from './pet-forms.js';
import { strands } from './pet-fur.js';
import { ear, eye, nose } from './pet-head.js';
import { FUR, aim, glow, mix, paint, rgb, spots, step } from './pet-mesh.js';

export const HEAD = [0, 1.03, 0.74];

const BROWN = rgb('#50311d'),
  DARK = rgb('#2b170c'),
  HONEY = rgb('#85603c'),
  MUZZLE = rgb('#a5825a'),
  BLACK = rgb('#120d0b'),
  CLAW = rgb('#8a7a62');

/* Шаг: z - насколько лапа вынесена вперед */
const front = (s, z) => [
  slab([s * 0.17, 0.92, 0.32], [s * 0.235, 0.56, 0.36 + z * 0.5], 0.21, 0.145, 0.12, 0.8),
  bone([s * 0.235, 0.56, 0.36 + z * 0.5], [s * 0.225, 0.18, 0.4 + z], 0.14, 0.105, 0.08),
  ...paw(s * 0.225, 0.45 + z, 0.108),
];
const hind = (s, z) => [
  slab([s * 0.16, 0.76, -0.5], [s * 0.225, 0.45, -0.4 + z * 0.5], 0.25, 0.155, 0.12, 0.8),
  bone([s * 0.225, 0.45, -0.4 + z * 0.5], [s * 0.215, 0.17, -0.55 + z], 0.14, 0.1, 0.08),
  bone([s * 0.215, 0.1, -0.56 + z], [s * 0.215, 0.09, -0.44 + z], 0.095, 0.09, 0.05),
  ...paw(s * 0.215, -0.42 + z, 0.1),
];
const STEPS = [[0.225, 0.55], [-0.225, 0.33], [0.215, -0.52], [-0.215, -0.32]];

const fBody = blend([
  egg([0, 0.8, 0.18], [0.31, 0.35, 0.44], 0.12, 0.06),
  egg([0, 1.04, 0.2], [0.19, 0.23, 0.26], 0.16),
  egg([0, 0.74, -0.26], [0.315, 0.33, 0.42], 0.14),
  egg([0, 0.8, -0.5], [0.29, 0.32, 0.27], 0.14),
  bone([0, 0.96, 0.4], [0, 1.02, 0.7], 0.26, 0.19, 0.16),
  egg([0, 0.86, -0.77], [0.06, 0.07, 0.07], 0.05),
  ...front(1, 0.1),
  ...front(-1, -0.12),
  ...hind(1, -0.1),
  ...hind(-1, 0.1),
]);

/* Широкий лоб, вогнутая переносица, короткая тупая морда */
const fHead = blend([
  egg([0, 0.035, 0.05], [0.185, 0.165, 0.185], 0.08),
  ...pair(s => egg([s * 0.105, -0.045, 0.06], [0.095, 0.105, 0.12], 0.07)),
  slab([0, -0.035, 0.17], [0, -0.07, 0.36], 0.092, 0.074, 0.07, 1.04),
  bone([0, 0.0, 0.2], [0, -0.025, 0.39], 0.05, 0.043, 0.04),
  bone([0, -0.12, 0.12], [0, -0.135, 0.33], 0.062, 0.046, 0.03),
  ...pair(s => blob([s * 0.085, 0.085, 0.175], [0.055, 0.032, 0.05], 0.045, s * 0.3)),
]);

const coat = ([x, y, z], [, ny, nz]) => {
  const n = spots(x * 0.8, y * 0.8, z * 0.8) * 0.14;
  let c = mix(BROWN, DARK, 1 - step(0.25, 0.62, y + n) + step(0.5, 1, -ny) * 0.4);
  c = mix(c, HONEY, step(0.82, 1.2, y + ny * 0.12 + n) * 0.7 + step(0.3, 0.6, z) * step(0.4, 0.9, nz) * 0.25);
  return y < 0.045 ? mix(c, BLACK, 0.6) : c;
};
const face = ([x, y, z], [, ny]) => {
  const a = Math.abs(x),
    n = spots(x * 2, y * 2, z * 2) * 0.03;
  let c = mix(BROWN, HONEY, step(0.0, 0.16, y + ny * 0.04 + n) * 0.6 + step(0.08, 0.17, a) * 0.2);
  c = mix(c, MUZZLE, step(0.19, 0.25, z + n));
  const e = Math.hypot((a - 0.1) * 0.9, (y - 0.045) * 1.5, (z - 0.212) * 0.8);
  c = mix(c, BLACK, 1 - step(0.022, 0.046, e));
  return mix(c, BLACK, z > 0.19 && Math.abs(y + 0.113 + (z - 0.19) * 0.06) < 0.011 ? 0.85 : z > 0.4 && y > -0.06 ? 0.5 : 0);
};

let saved;
/* Между частями шкуры - yield: постройку можно растянуть на несколько кадров */
export function* bearCoat() {
  if (saved) return saved;
  const skin = paint(sculpt(fBody, [-0.44, -0.03, -0.92, 0.44, 1.36, 0.96], 0.058), coat, p => [0.9, 0, 1, 1 - step(0.45, 0.7, p[1])], fBody);
  yield;
  const hair = strands(skin, {
      len: ([x, y, z], n) => {
        const collar = (y - 0.98) * 0.2 + (z - 0.58) * 0.98;
        if (y < 0.15 || Math.abs(collar) < 0.045) return 0;
        if (collar > 0) return 0.09;
        return 0.12 + step(0.35, 0.7, y) * 0.03 + (n[1] < -0.4 ? 0.035 : 0) + step(0.1, 0.4, z) * step(0.9, 1.1, y) * 0.04;
      },
      flow: ([x, y, z]) => (y < 0.5 ? [0, -1, -0.25] : [x * 0.5, -0.75, -1 + step(0.3, 0.55, z) * 0.5]),
      gap: 0.53,
      lift: ([, y]) => 0.08 + step(0.3, 0.7, y) * 0.13,
      wide: 0.23,
    });
  yield;
  const muzzle = paint(sculpt(fHead, [-0.26, -0.25, -0.16, 0.26, 0.24, 0.47], 0.027), face, FUR, fHead),
    cheeks = strands(muzzle, {
      len: ([x, y, z]) => (z > 0.27 || (z > 0.15 && Math.abs(x) < 0.14 && y < 0.09) ? 0 : 0.062 + step(0.16, 0.02, z) * 0.05),
      flow: ([x, y]) => [x * 3.5, y > 0.08 ? 0.05 : -0.5, -0.9],
      gap: 0.42,
      seed: 5,
    }),
    ears = pair(s => ear([s * 0.14, 0.15, 0.03], [0.05, s * 0.35, -s * 0.5], 0.075, 0.115, { back: BROWN, edge: HONEY, inner: mix(DARK, HONEY, 0.25) }, 1)),
    claws = STEPS.flatMap(([x, z]) =>
      [-0.058, -0.02, 0.022, 0.06].map((d, i) => {
        const g = new T.ConeGeometry(0.0155, 0.095, 5, 1, true);
        g.rotateX(Math.PI / 2);
        return paint(aim(g, [x + d, 0.036, z + (i % 3 ? 0.205 : 0.185)], [d * 1.2, -0.42, 1]), ([, , q]) => mix(DARK, CLAW, (q - z - 0.15) * 12), [0.4, 0, 0, 0]);
      }),
    ),
    eyes = k => pair(s => eye(fHead, [s * 0.32, 0.045, 0.45], [-s * 0.68, 0, -0.73], 0.026, k.g > 2 ? glow(k.c, 3) : rgb('#6b3a14'), [s * 0.5, 0.0, 0.86], { c: BLACK, low: 1.0, tilt: 0.3 }, 0.4));
  yield;
  return (saved = { body: [skin, claws], hair, head: [muzzle, cheeks, ears, nose([0, -0.03, 0.428], [0.047, 0.035, 0.026])], eyes, fBody });
}
