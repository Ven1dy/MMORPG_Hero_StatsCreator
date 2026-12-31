/**
 * Шкура лиса: сидит, хвост обернут вокруг лап. Рыжий, белая грудь, темные чулки. Строится один раз и запоминается.
 */
import { blend, blob, bone, chain } from '../model/sculpt-forms.js';
import { sculpt } from '../model/sculpt.js';
import { egg, pair, paw, slab } from './pet-forms.js';
import { strands } from './pet-fur.js';
import { ear, eye, nose } from './pet-head.js';
import { FUR, glow, mix, paint, rgb, spots, step } from './pet-mesh.js';

export const HEAD = [0, 0.64, 0.13];
/* Основание хвоста */
export const TAIL = [0, 0.118, -0.26];

const RED = rgb('#a34a18'),
  DEEP = rgb('#6e2a0f'),
  GOLD = rgb('#b57538'),
  WHITE = rgb('#c9c0b0'),
  SOCK = rgb('#1c1412');

const fBody = blend([
  egg([0, 0.18, -0.13], [0.135, 0.16, 0.17], 0.06, 0.3),
  slab([0, 0.24, -0.1], [0, 0.47, 0.05], 0.135, 0.11, 0.08, 0.9),
  egg([0, 0.41, 0.09], [0.095, 0.13, 0.09], 0.06),
  bone([0, 0.47, 0.05], [0, 0.64, 0.12], 0.092, 0.074, 0.06),
  ...pair(s => [
    slab([s * 0.06, 0.45, 0.07], [s * 0.066, 0.29, 0.13], 0.068, 0.045, 0.05, 0.7),
    bone([s * 0.066, 0.29, 0.13], [s * 0.058, 0.06, 0.15], 0.037, 0.024, 0.03),
    ...paw(s * 0.058, 0.17, 0.034),
    /* Сложенная задняя лапа: бедро, колено у живота, стопа на полу */
    egg([s * 0.11, 0.17, -0.05], [0.06, 0.13, 0.15], 0.04, 0.45),
    bone([s * 0.132, 0.17, 0.05], [s * 0.13, 0.05, -0.06], 0.046, 0.03, 0.04),
    bone([s * 0.13, 0.034, -0.08], [s * 0.128, 0.03, 0.09], 0.027, 0.028, 0.02),
    ...paw(s * 0.128, 0.105, 0.034),
  ]),
]);

/* Узкая острая морда с широкими скулами */
const fHead = blend([
  egg([0, 0.03, 0.035], [0.088, 0.077, 0.095], 0.04, -0.1),
  ...pair(s => egg([s * 0.056, -0.005, 0.045], [0.05, 0.05, 0.062], 0.03)),
  slab([0, 0.002, 0.09], [0, -0.032, 0.212], 0.048, 0.023, 0.045, 0.92),
  bone([0, 0.018, 0.11], [0, -0.018, 0.215], 0.022, 0.015, 0.025),
  bone([0, -0.045, 0.07], [0, -0.056, 0.18], 0.026, 0.014, 0.018),
  ...pair(s => blob([s * 0.038, 0.047, 0.092], [0.026, 0.014, 0.026], 0.02, s * 0.35)),
]);

/* Хвост лежит дугой: от крупа вокруг правого бока к передним лапам */
const fTail = blend(
  chain([[0, 0, 0.03, 0.035], [-0.12, 0.01, -0.06, 0.06], [-0.25, 0.03, 0.02, 0.085], [-0.31, 0.034, 0.2, 0.092], [-0.255, 0.018, 0.38, 0.075], [-0.14, -0.025, 0.49, 0.045], [-0.05, -0.05, 0.52, 0.012]], 0.06),
);

const coat = ([x, y, z], [nx, ny, nz]) => {
  const n = spots(x * 2, y * 2, z * 2) * 0.05,
    bib = step(0.02, 0.09, z - Math.max(0, y - 0.44) * 0.5 + nz * 0.05 - Math.abs(x) * 0.55 - Math.max(0, 0.36 - y) * 0.1 + n * 0.4) * step(0.24, 0.32, y);
  let c = mix(RED, DEEP, step(0.1, 0.9, -nz * 0.7 + ny * 0.5) * 0.7 + n);
  c = mix(c, GOLD, step(0.3, 0.9, Math.abs(nx)) * 0.35);
  c = mix(c, WHITE, bib);
  const leg = z > 0.09 ? 1 - step(0.17, 0.27, y + n) : 1 - step(0.05, 0.085, y);
  return mix(c, SOCK, leg * (z > -0.1 ? 1 : 0));
};
const face = ([x, y, z], [, ny]) => {
  const a = Math.abs(x),
    white = step(-0.004, -0.024, y + z * 0.13 - a * 0.34 + (z < 0.09 ? 0.02 : 0));
  let c = mix(RED, DEEP, step(0.05, 0.1, y + ny * 0.02) * 0.5);
  c = mix(c, GOLD, step(0.05, 0.0, y) * 0.4);
  c = mix(c, WHITE, white * step(0, 0.04, z));
  const e = Math.hypot((a - 0.062) * 0.8, (y - 0.026 + (z - 0.12) * 0.55) * 1.6, (z - 0.122) * 0.6);
  c = mix(c, SOCK, 1 - step(0.0145, 0.024, e));
  return mix(c, SOCK, z > 0.09 && Math.abs(y + 0.041 + (z - 0.09) * 0.08) < 0.005 ? 0.85 : 0);
};
const plumeColor = ([x, y, z], [, ny]) => mix(mix(RED, DEEP, step(0, 0.9, ny) * 0.5), WHITE, step(0.36, 0.42, z + spots(x * 3, y * 3, z * 3) * 0.03) * (x > -0.32 ? 1 : 0));

let saved;
/* Между частями шкуры - yield: постройку можно растянуть на несколько кадров */
export function* foxCoat() {
  if (saved) return saved;
  const skin = paint(sculpt(fBody, [-0.24, -0.02, -0.36, 0.24, 0.76, 0.26], 0.026), coat, p => [0.86, 0, 1, p[2] > 0 || p[1] > 0.3 ? 1 : 0.4], fBody);
  yield;
  const hair = strands(skin, {
      len: ([x, y, z], n) => (y < 0.1 || (z > 0.1 && y < 0.3) ? 0 : 0.055 + step(0.05, 0.12, z) * step(0.3, 0.5, y) * 0.045 + (n[2] < -0.5 ? 0.02 : 0)),
      flow: ([x, y, z]) => (y > 0.3 ? [x * 0.8, -1, z > 0.04 ? 0.25 : -0.3] : [x, -0.7, -0.6]),
      gap: 0.47,
    });
  yield;
  const muzzle = paint(sculpt(fHead, [-0.13, -0.11, -0.08, 0.13, 0.13, 0.26], 0.0135), face, FUR, fHead),
    cheeks = strands(muzzle, {
      len: ([x, y, z]) => (z > 0.12 || (z > 0.075 && Math.abs(y) < 0.05) ? 0 : 0.034 + step(0.05, 0.09, Math.abs(x)) * step(0.03, -0.01, y) * 0.05),
      flow: ([x, y]) => [x * 9, y > 0.04 ? 0.1 : -0.5, -0.9],
      gap: 0.4,
      seed: 5,
    }),
    ears = pair(s => ear([s * 0.057, 0.08, 0.005], [0.05, s * 0.4, -s * 0.3], 0.052, 0.15, { back: SOCK, edge: SOCK, inner: ([, y]) => mix(mix(WHITE, SOCK, 0.6), SOCK, step(0.13, 0.22, y)) }));
  yield;
  const tail = paint(sculpt(fTail, [-0.44, -0.1, -0.2, 0.06, 0.13, 0.56], 0.03), plumeColor, [0.86, 0, 1, 0.3]),
    /* Вдоль хвоста: касательная к дуге вокруг тела */
    plume = strands(tail, { len: ([, , z]) => 0.095 - step(0.42, 0.54, z) * 0.04, flow: ([x, , z]) => [z * 1.9 - 0.42, 0, -x * 1.9 - 0.12 - (z > 0.35 ? 0.35 : 0)], gap: 0.42, lift: 0.27, seed: 9 }),
    eyes = k => pair(s => eye(fHead, [s * 0.2, 0.027, 0.22], [-s * 0.8, 0, -0.6], 0.0165, k.g > 2 ? glow(k.c, 3) : glow('#e08a10', 0.7), [s * 0.6, 0.04, 0.8], { c: SOCK, low: 0.9, tilt: 0.3 }));
  yield;
  return (saved = { body: [skin], hair, head: [muzzle, cheeks, ears, nose([0, -0.02, 0.233], [0.0145, 0.012, 0.012])], tail: [tail, plume], eyes, fBody });
}
