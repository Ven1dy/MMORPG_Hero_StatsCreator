/**
 * Шкура волка: лепка тела, головы и хвоста, окрас и пряди. Строится один раз и запоминается.
 */
import { blend, blob, bone, chain } from '../model/sculpt-forms.js';
import { sculpt } from '../model/sculpt.js';
import { T } from '../kit/three.js';
import { egg, pair, paw, slab } from './pet-forms.js';
import { strands } from './pet-fur.js';
import { ear, eye, nose } from './pet-head.js';
import { BARE, FUR, glow, mix, paint, put, rgb, spots, step } from './pet-mesh.js';

/* Где крепится голова: от этой точки она поворачивается */
export const HEAD = [0, 0.89, 0.6];

const BACK = rgb('#25272c'),
  SIDE = rgb('#606166'),
  TAN = rgb('#7d674f'),
  PALE = rgb('#b5aea2'),
  DARK = rgb('#17171a');

const front = (s, z) => [
  slab([s * 0.085, 0.86, 0.24], [s * 0.125, 0.6, 0.37], 0.11, 0.09, 0.08, 0.62),
  bone([s * 0.12, 0.6, 0.36], [s * 0.118, 0.45, 0.25 + z * 0.4], 0.08, 0.056, 0.06),
  bone([s * 0.118, 0.45, 0.25 + z * 0.4], [s * 0.108, 0.17, 0.3 + z], 0.053, 0.034, 0.03),
  bone([s * 0.108, 0.17, 0.3 + z], [s * 0.108, 0.06, 0.325 + z], 0.036, 0.035, 0.03),
  ...paw(s * 0.108, 0.355 + z),
];
const hind = (s, z) => [
  slab([s * 0.1, 0.72, -0.36], [s * 0.125, 0.49, -0.24 + z * 0.4], 0.155, 0.085, 0.08, 0.6),
  bone([s * 0.125, 0.49, -0.24 + z * 0.4], [s * 0.115, 0.27, -0.47 + z], 0.075, 0.036, 0.04),
  bone([s * 0.115, 0.275, -0.475 + z], [s * 0.112, 0.06, -0.425 + z], 0.036, 0.033, 0.025),
  ...paw(s * 0.112, -0.39 + z, 0.047),
];

const fBody = blend([
  egg([0, 0.7, 0.2], [0.17, 0.225, 0.3], 0.06, 0.08),
  egg([0, 0.66, 0.4], [0.13, 0.18, 0.13], 0.08),
  egg([0, 0.735, -0.12], [0.13, 0.155, 0.28], 0.08, -0.05),
  egg([0, 0.76, -0.35], [0.135, 0.165, 0.18], 0.08, -0.2),
  bone([0, 0.84, 0.22], [0, 0.91, 0.56], 0.135, 0.125, 0.12),
  bone([0, 0.72, 0.4], [0, 0.85, 0.56], 0.14, 0.115, 0.08),
  ...front(1, 0.04),
  ...front(-1, -0.07),
  ...hind(1, -0.06),
  ...hind(-1, 0.05),
]);

/* Голова в своих координатах: начало - затылок, морда вдоль +z и вниз */
const fHead = blend([
  egg([0, 0.035, 0.06], [0.112, 0.1, 0.13], 0.05, -0.15),
  ...pair(s => egg([s * 0.062, -0.012, 0.075], [0.062, 0.07, 0.085], 0.04)),
  slab([0, 0.0, 0.14], [0, -0.06, 0.31], 0.066, 0.043, 0.05, 0.9),
  bone([0, 0.02, 0.17], [0, -0.03, 0.32], 0.036, 0.027, 0.03),
  bone([0, -0.07, 0.1], [0, -0.095, 0.27], 0.042, 0.026, 0.02),
  ...pair(s => blob([s * 0.05, 0.058, 0.135], [0.034, 0.02, 0.036], 0.025, s * 0.35)),
]);

const fTail = blend(chain([[0, 0, 0.04, 0.05], [0, -0.09, -0.1, 0.066], [0, -0.26, -0.19, 0.08], [0, -0.43, -0.24, 0.058], [0, -0.55, -0.29, 0.02]], 0.05));

const coat = ([x, y, z], [, ny]) => {
  const n = spots(x * 1.3, y * 1.3, z * 1.3) * 0.12,
    top = step(0.66, 0.93, y + ny * 0.09 + n),
    leg = 1 - step(0.4, 0.56, y);
  let c = mix(SIDE, BACK, top);
  c = mix(c, TAN, step(0.12, 0.75, leg) * 0.75 + (1 - Math.abs(y - 0.62) * 5) * 0.25);
  c = mix(c, PALE, Math.max(step(0.25, 0.8, -ny) * (1 - top) * step(-0.45, -0.2, z), leg * 0.45, step(0.4, 0.56, z) * (1 - step(0.72, 0.86, y)) * 0.8));
  return y < 0.03 ? mix(c, DARK, 0.5) : c;
};
const face = ([x, y, z], [, ny]) => {
  const line = Math.abs(x) + spots(x, y, z) * 0.01,
    mask = step(-0.028, 0.012, y + z * 0.12 - line * 0.2);
  let c = mix(PALE, SIDE, mask);
  c = mix(c, BACK, step(0.02, 0.08, y + ny * 0.02) * 0.85 + (1 - step(0.012, 0.042, line)) * mask * 0.7);
  if (z > 0.13) c = mix(c, TAN, mask * 0.3);
  /* Темная кайма у глаз и губ */
  const e = Math.hypot((line - 0.08) * 0.8, (y - 0.032 + (z - 0.17) * 0.3) * 1.5, (z - 0.168) * 0.75);
  c = mix(c, DARK, (1 - step(0.019, 0.034, e)) * 0.95);
  return mix(c, DARK, z > 0.12 && Math.abs(y + 0.072 + (z - 0.12) * 0.1) < 0.008 ? 0.85 : 0);
};

/* Место ошейника: расстояние вдоль шеи от его середины */
const collarAt = (y, z) => (y - 0.83) * 0.42 + (z - 0.47) * 0.9;

let saved;
/* Между частями шкуры - yield: постройку можно растянуть на несколько кадров */
export function* wolfCoat() {
  if (saved) return saved;
  const vertical = p => [0.88, 0, 1, 1 - step(0.45, 0.62, p[1])],
    skin = paint(sculpt(fBody, [-0.32, -0.02, -0.72, 0.32, 1.12, 0.74], 0.039), coat, vertical, fBody);
  yield;
  const hair = strands(skin, {
      len: ([x, y, z], n) => {
        if (Math.abs(collarAt(y, z)) < 0.03) return 0;
        if (collarAt(y, z) > 0) return collarAt(y, z) > 0.07 ? 0.06 : 0;
        if (y < 0.42) return y > 0.14 ? 0.07 : 0;
        const mane = step(0.12, 0.4, z) * step(0.5, 0.7, y);
        return 0.08 + mane * 0.07 + (n[1] > 0.6 ? 0.02 : 0) + (n[1] < -0.5 ? 0.02 : 0) + (z < -0.4 && y < 0.7 ? 0.03 : 0);
      },
      flow: ([x, y, z]) => (y < 0.45 ? [0, -1, -0.35] : [0, -0.55 - step(0.3, 0.55, z) * 0.5, -1 + step(0.42, 0.6, z) * 0.7]),
      gap: 0.535,
      lift: ([, y]) => 0.05 + step(0.3, 0.6, y) * 0.17,
    });
  yield;
  const muzzle = paint(sculpt(fHead, [-0.16, -0.17, -0.1, 0.16, 0.17, 0.38], 0.019), face, FUR, fHead),
    cheeks = strands(muzzle, {
      len: ([x, y, z]) => (z > 0.2 || (z > 0.12 && y < 0.05) ? 0 : z > 0.09 ? 0.036 : 0.06 + step(0.0, -0.05, y) * 0.035 + step(0.05, 0.1, Math.abs(x)) * 0.03),
      flow: ([x, y]) => [x * 5, -0.35 + (y > 0.05 ? 0.35 : 0), -1],
      gap: 0.4,
      seed: 5,
    }),
    ears = pair(s => ear([s * 0.068, 0.105, 0.02], [0.02, s * 0.35, -s * 0.24], 0.053, 0.135, { back: mix(BACK, TAN, 0.3), edge: DARK, inner: mix(DARK, TAN, 0.6) })),
    claws = [[0.108, 0.395], [-0.108, 0.285], [0.112, -0.45], [-0.112, -0.34]].flatMap(([x, z]) =>
      [-0.027, -0.009, 0.011, 0.028].map(d => paint(put(new T.ConeGeometry(0.0075, 0.034, 4, 1, true), [x + d, 0.016, z + 0.068], [1.9, 0, 0]), rgb('#1b1a1c'), BARE)),
    );
  yield;
  const brush = paint(sculpt(fTail, [-0.12, -0.62, -0.38, 0.12, 0.1, 0.12], 0.034), (p, n) => mix(mix(SIDE, BACK, step(-0.3, 0.5, n[2] * -1 + n[1])), DARK, step(-0.38, -0.5, p[1])), [0.88, 0, 1, 1]),
    plume = strands(brush, { len: p => 0.1 + step(0, -0.2, p[1]) * 0.03, flow: () => [0, -1, -0.45], gap: 0.4, lift: 0.26, seed: 9 }),
    eyes = k => pair(s => eye(fHead, [s * 0.3, 0.032, 0.3], [-s * 0.86, 0, -0.51], 0.0195, k.g > 2 ? glow(k.c, 3) : glow('#d98a1c', 0.55), [s * 0.62, 0.02, 0.8], { c: DARK, low: 0.95, tilt: 0.45 }));
  yield;
  return (saved = { body: [skin, claws], hair, head: [muzzle, cheeks, ears, nose([0, -0.03, 0.352], [0.024, 0.019, 0.017])], tail: [brush, plume], eyes, fBody });
}
