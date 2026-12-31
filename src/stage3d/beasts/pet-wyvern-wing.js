/**
 * Крыло дракончика: кость с когтем, четыре пальца и перепонка между ними. s = 1 - левое крыло, -1 - правое.
 */
import { smoothCurve } from '../kit/shapes.js';
import { tube } from '../kit/tube.js';
import { gearPaints, jewel, part, spike } from './pet-gear.js';
import { glow, mix, paint, raw, step } from './pet-mesh.js';
import { DEEP, EMBER, HORN, RED } from './pet-wyvern-coat.js';

/* Плечо, локоть, запястье */
const S = [0.12, 0.68, -0.08],
  E = [0.27, 0.8, -0.18],
  W = [0.36, 1.14, -0.17];
/* Пальцы: дуга от запястья до края; последняя линия - бок тела */
const FINGERS = [
  [W, [0.56, 1.32, -0.16], [0.8, 1.29, -0.2]],
  [W, [0.6, 1.12, -0.13], [0.84, 0.92, -0.2]],
  [W, [0.5, 0.92, -0.13], [0.66, 0.6, -0.22]],
  [W, [0.36, 0.84, -0.19], [0.4, 0.44, -0.26]],
  [S, [0.13, 0.55, -0.12], [0.12, 0.4, -0.15]],
];

export function wyvernWing(s, k) {
  const m = p => [p[0] * s, p[1], p[2]],
    curves = FINGERS.map(f => smoothCurve(f.map(m))),
    P = gearPaints(k),
    lit = k.g > 2,
    parts = [],
    bone = (pts, r0, r1, c = RED) => part(tube(smoothCurve(pts.map(m)), t => r0 + (r1 - r0) * t, 6, 5), [c, [0.45, 0.1, -0.8, 0]]);
  const arm = smoothCurve([S, [0.21, 0.71, -0.14], E, [0.325, 0.97, -0.185], W].map(m));
  parts.push(part(tube(arm, t => 0.05 - t * 0.024 + 0.008 * Math.exp(-(((t - 0.42) / 0.07) ** 2)), 12, 7), [mix(RED, DEEP, 0.3), [0.5, 0.08, -0.9, 0]]));
  FINGERS.slice(0, 4).forEach((f, i) => parts.push(bone(f, 0.019 - i * 0.001, 0.004, DEEP), spike([HORN, [0.4, 0, 0, 0]], m(f[2]), [s * (0.7 - i * 0.2), 0.3 - i * 0.4, 0], 0.05, 0.008, 4)));
  parts.push(spike([HORN, [0.35, 0, 0, 0]], m([W[0] - 0.005, W[1] + 0.01, W[2]]), [s * -0.15, 1, 0.45], 0.12, 0.018));
  /* Последнее полотно растет от самой руки, а не от одной точки */
  const web = (i, u, v) => {
    const [p, q] = [curves[i].getPoint(u), curves[i + 1].getPoint(u)];
    if (i < 3) return p.lerp(q, v);
    const root = curves[3].getPoint(0),
      side = curves[4].getPoint(0);
    return p.lerp(q, v).add(arm.getPoint(1 - v).sub(root.lerp(side, v)).multiplyScalar(1 - u));
  };
  /* Перепонка: край вогнут между пальцами, полотно провисает назад */
  for (let i = 0; i < 4; i++) {
    const M = 4,
      pos = [],
      ix = [],
      key = [];
    /* У светящегося края ряд точек двойной: граница цвета резкая */
    const line = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, ...(lit ? [0.95, 0.9501] : []), 1];
    line.forEach((h, a) => {
      for (let b = 0; b <= M; b++) {
        const v = b / M,
          arch = Math.sin(Math.PI * v),
          u = h * (1 - 0.2 * arch),
          p = web(i, u, v);
        pos.push(p.x, p.y, p.z - arch * 0.045 * u);
        key.push([h, arch]);
        if (a < line.length - 1 && b < M) {
          const o = a * (M + 1) + b;
          ix.push(o, o + 1, o + M + 1, o + 1, o + M + 2, o + M + 1);
        }
      }
    });
    if (s < 0) ix.reverse();
    let n = 0;
    parts.push(
      paint(raw(pos, ix), () => {
        const [u, arch] = key[n++];
        if (lit && u > 0.95) return glow(k.c, 1.1);
        return mix(mix(DEEP, EMBER, arch * 0.75), RED.map(x => x * 0.55), step(0.55, 1, u) * 0.8);
      }, [0.55, 0, -0.5, 0]),
    );
  }
  /* Латы на кости крыла */
  if (k.g > 1) {
    parts.push(part(tube(smoothCurve([m([0.29, 0.86, -0.2]), m([0.325, 0.97, -0.185]), m([0.355, 1.08, -0.165])]), t => 0.032 + Math.sin(t * 3.14) * 0.018, 8, 7), k.g > 3 ? P.trim : P.steel));
    parts.push(jewel(P, m([0.325, 0.97, -0.13]), [0, 0, 1], 0.022));
    if (lit) for (const t of [0.15, 0.5, 0.85]) parts.push(spike(P.trim, m([0.27 + t * 0.07, 0.86 + t * 0.22, -0.2]), [s * -1, 0.55, 0], 0.11, 0.015));
  }
  return parts;
}
