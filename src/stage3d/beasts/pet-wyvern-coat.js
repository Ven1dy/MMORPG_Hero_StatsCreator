/**
 * Дракончик: лепка тела, шеи, хвоста и головы, чешуя, брюшные щитки, шипы и рога. Крылья - в pet-wyvern-wing.js.
 */
import { T } from '../kit/three.js';
import { smoothCurve } from '../kit/shapes.js';
import { tube } from '../kit/tube.js';
import { blend, blob, bone, chain } from '../model/sculpt-forms.js';
import { sculpt } from '../model/sculpt.js';
import { egg, hit, pair, slab } from './pet-forms.js';
import { strands } from './pet-fur.js';
import { eye } from './pet-head.js';
import { aim, facet, glow, mix, paint, raw, rgb, spots, step } from './pet-mesh.js';

export const HEAD = [0, 1.0, 0.13];

export const RED = rgb('#7a2219');
export const DEEP = rgb('#3a0f14');
export const EMBER = rgb('#a34a2a');
export const SAND = rgb('#c79a5c');
export const HORN = rgb('#3a2f2a');
const TIP = rgb('#b8a184'),
  SCALES = [0.5, 0.08, -0.95, 0];

/* Хвост уходит за спину и ложится дугой к передним лапам */
const TAIL = [[0, 0.3, -0.12, 0.12], [-0.05, 0.15, -0.33, 0.092], [-0.22, 0.075, -0.45, 0.07], [-0.42, 0.055, -0.36, 0.053], [-0.52, 0.045, -0.13, 0.039], [-0.52, 0.05, 0.05, 0.026], [-0.47, 0.085, 0.17, 0.014]];
const NECK = [[0, 0.62, 0.05, 0.115], [0, 0.76, 0.03, 0.085], [0, 0.88, 0.045, 0.068], [0, 0.99, 0.11, 0.066]];

const fBody = blend([
  egg([0, 0.38, -0.02], [0.155, 0.19, 0.165], 0.06),
  egg([0, 0.56, 0.05], [0.14, 0.15, 0.13], 0.08, 0.2),
  chain(NECK, 0.05),
  chain(TAIL, 0.05),
  ...pair(s => [
    bone([s * 0.08, 0.63, -0.02], [s * 0.13, 0.68, -0.08], 0.07, 0.05, 0.05),
    egg([s * 0.15, 0.3, 0.02], [0.075, 0.14, 0.15], 0.04, 0.5),
    bone([s * 0.18, 0.24, 0.12], [s * 0.18, 0.1, -0.03], 0.055, 0.036, 0.03),
    bone([s * 0.18, 0.1, -0.03], [s * 0.18, 0.045, 0.1], 0.036, 0.04, 0.02),
    ...[-0.36, 0, 0.36].map(a => bone([s * 0.18, 0.04, 0.09], [s * 0.18 + Math.sin(a) * 0.12, 0.024, 0.09 + Math.cos(a) * 0.12], 0.032, 0.022, 0.015)),
  ]),
]);

/* Голова: широкий лоб, надбровья, скулы, ноздри, приоткрытая пасть */
const fHead = blend([
  egg([0, 0.035, 0.05], [0.098, 0.082, 0.115], 0.04),
  slab([0, 0.012, 0.12], [0, -0.018, 0.275], 0.062, 0.043, 0.05, 1.12),
  ...pair(s => [
    blob([s * 0.06, 0.082, 0.115], [0.034, 0.018, 0.06], 0.025, s * 0.5),
    egg([s * 0.075, -0.012, 0.045], [0.034, 0.045, 0.07], 0.03),
    blob([s * 0.026, 0.022, 0.29], [0.018, 0.016, 0.02], 0.018),
  ]),
  bone([0, -0.055, 0.05], [0, -0.09, 0.245], 0.05, 0.028, 0.018),
  egg([0, -0.044, 0.25], [0.07, 0.0085, 0.13], 0.012, 0.12),
].map((f, i) => (i === 9 ? { ...f, cut: true } : f)));

const belly = ([x, y, z], nz) => step(0.2, 0.7, nz + (y > 0.6 ? 0.1 : 0)) * step(0.13, 0.06, Math.abs(x)) * (y > 0.24 && z > -0.02 ? 1 : 0);
const coat = (p, [, ny, nz]) => {
  const [x, y, z] = p,
    n = spots(x * 2.2, y * 2.2, z * 2.2) * 0.25,
    top = step(-0.1, 0.8, ny * 0.6 - nz * 0.7 + n);
  let c = mix(RED, DEEP, top * 0.75);
  c = mix(c, EMBER, step(0.1, 0.16, Math.abs(x)) * (1 - top) * 0.4 + n * 0.5);
  if (y < 0.13 && Math.hypot(x, z) > 0.4) c = mix(c, DEEP, step(0.4, 0.52, Math.abs(x)) * 0.5);
  return mix(c, SAND, belly(p, nz));
};
const face = ([x, y, z], [, ny]) => {
  const a = Math.abs(x);
  let c = mix(RED, DEEP, step(0.2, 0.9, ny) * 0.65);
  c = mix(c, EMBER, step(0.13, 0.28, z) * 0.45 + step(0.05, 0.1, a) * 0.2);
  c = mix(c, SAND, step(-0.052, -0.068, y) * 0.9);
  c = mix(c, DEEP, (1 - step(0.02, 0.036, Math.hypot(y - 0.045, (z - 0.15) * 0.7))) * step(0.04, 0.06, a));
  /* Пасть внутри темная, ноздри - пятна */
  if (z > 0.11 && Math.abs(y + 0.046) < 0.011 && a < 0.062) return [0.05, 0.006, 0.006];
  return mix(c, DEEP, (1 - step(0.006, 0.012, Math.hypot(a - 0.027, y - 0.034, z - 0.302))) * 0.95);
};

/* Щитки на груди и шее: выгнутые полосы внахлест */
function scutes() {
  return Array.from({ length: 11 }, (_, i) => {
    const y = 0.33 + i * 0.056,
      w = i < 6 ? 0.095 - Math.abs(i - 3) * 0.005 : 0.075 - (i - 6) * 0.006,
      pos = [],
      ix = [];
    for (const [dy, h] of [[0.036, 0.004], [-0.018, 0.016], [-0.032, 0.002]])
      for (let j = 0; j <= 6; j++) {
        const x = (j / 3 - 1) * w,
          p = hit(fBody, [x, y + dy + Math.abs(j - 3) * 0.004, 0.6], [0, 0, -1], 0.7);
        pos.push(p[0], p[1], p[2] + h);
      }
    for (let r = 0; r < 2; r++) for (let j = 0; j < 6; j++) ix.push(r * 7 + j, r * 7 + 7 + j, r * 7 + j + 1, r * 7 + j + 1, r * 7 + 7 + j, r * 7 + 8 + j);
    return paint(raw(pos, ix), ([, q]) => mix(SAND, EMBER, step(0.01, -0.03, q - y) * 0.5), [0.45, 0, -0.35, 0]);
  });
}

/* Плоский шип: at - основание, dir - куда растет, h - высота, w - длина основания */
const thorn = (at, dir, h, w, c = HORN, end = TIP) => {
  const g = new T.ConeGeometry(1, 1, 4, 1, true);
  g.rotateX(Math.PI / 2);
  g.translate(0, 0, 0.4);
  return paint(aim(facet(g), at, dir, [0.011, w, h]), p => mix(c, end, Math.hypot(...p.map((v, i) => v - at[i])) / h - 0.25), [0.4, 0, -0.3, 0]);
};
/* Гребень: по шее и спине сзади, по хвосту сверху */
const crest = () => [
  ...Array.from({ length: 9 }, (_, i) => {
    const y = 0.97 - i * 0.075,
      p = hit(fBody, [0, y, -0.8], [0, 0, 1], 1.2);
    return thorn(p, [0, 0.55, -1], 0.065 + Math.sin(i * 0.42) * 0.045, 0.024);
  }),
  ...TAIL.slice(1, 6).flatMap((a, i) => {
    const b = TAIL[i + 2];
    return [0, 0.5].map(t => thorn([0, 1, 2].map(q => a[q] + (b[q] - a[q]) * t + (q === 1 ? (a[3] + (b[3] - a[3]) * t) * 0.92 : 0)), [(a[0] - b[0]) * 1.4, 1, (a[2] - b[2]) * 1.4], 0.07 - i * 0.008, 0.02));
  }),
  /* Наконечник хвоста */
  ...[-0.9, 0, 0.9].map(a => thorn([-0.47, 0.085, 0.17], [0.35 * Math.cos(a) + Math.sin(a), 0.45, 0.9 * Math.cos(a) - Math.sin(a) * 0.35], a ? 0.1 : 0.15, 0.024, DEEP, RED)),
];
const horn = (points, r) =>
  paint(tube(smoothCurve(points), t => r * (1 - t) ** 0.8 + 0.002, 7, 5), p => mix(HORN, TIP, Math.hypot(...p.map((v, i) => v - points[0][i])) * 4.5 - 0.3), [0.38, 0, -0.5, 0]);

let saved;
/* Между частями шкуры - yield: постройку можно растянуть на несколько кадров */
export function* wyvernCoat() {
  if (saved) return saved;
  const skin = paint(sculpt(fBody, [-0.62, -0.02, -0.58, 0.3, 1.1, 0.32], 0.034), coat, SCALES, fBody);
  yield;
  const scales = strands(skin, {
      len: ([x, y, z], n) => (belly([x, y, z], n[2]) > 0.3 || y < 0.06 || Math.abs(y - 0.84) < 0.026 ? 0 : 0.045 + step(0.3, 0.55, y) * 0.012),
      flow: ([x, y, z]) => (z < -0.2 || x < -0.3 ? [z * 1.6 - 0.1, -0.35, -x * 1.6 - 0.2] : [x * 0.5, -1, -0.5]),
      gap: 0.71,
      lift: 0.09,
      wide: 0.42,
      bulge: 0.07,
      blunt: 1,
      wild: 0.1,
      root: 0.55,
      tip: 1.4,
    });
  yield;
  const skull = paint(sculpt(fHead, [-0.14, -0.14, -0.1, 0.14, 0.14, 0.34], 0.018), face, SCALES, fHead),
    horns = pair(s => [
      horn([[s * 0.055, 0.09, 0.0], [s * 0.085, 0.15, -0.08], [s * 0.11, 0.17, -0.19], [s * 0.115, 0.23, -0.28]], 0.026),
      horn([[s * 0.09, 0.02, -0.01], [s * 0.14, 0.03, -0.07], [s * 0.17, 0.07, -0.14]], 0.017),
      horn([[s * 0.085, -0.03, 0.01], [s * 0.125, -0.05, -0.04], [s * 0.145, -0.04, -0.1]], 0.013),
      ...[0.17, 0.21, 0.25].map(z => thorn([s * 0.045, -0.032, z], [s * 0.1, -1, 0.1], 0.03, 0.007, TIP)),
    ]),
    claws = pair(s => [-0.36, 0, 0.36].map(a => thorn([s * 0.18 + Math.sin(a) * 0.125, 0.022, 0.09 + Math.cos(a) * 0.13], [Math.sin(a), -0.3, Math.cos(a)], 0.05, 0.014))),
    eyes = k => pair(s => eye(fHead, [s * 0.35, 0.045, 0.25], [-s * 0.93, 0, -0.37], 0.024, k.g > 2 ? glow(k.c, 3) : glow('#ffb01c', 1), [s * 0.74, 0.02, 0.67], { c: DEEP, low: 0.95, tilt: 0.5 }));
  yield;
  return (saved = { body: [skin, scutes(), crest(), claws], hair: scales, head: [skull, horns], eyes, fBody });
}
