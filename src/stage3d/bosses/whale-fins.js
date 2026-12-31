/**
 * Плавники Небесного Кита: длинные грудные плавники с маховыми перьями и хвостовая лопасть.
 */
import { smoothCurve } from '../kit/shapes.js';
import { tube } from '../kit/tube.js';
import { glow, mix, paint, raw, rgb, step } from '../beasts/pet-mesh.js';
import { unit } from './details.js';
import { SKY, STAR } from './whale-body.js';

const WHITE = rgb('#b9c4cc');

/* Перо: at - корень, dir - куда растет, up - нормаль верхней стороны, l и w - размер, a и b - цвет корня и края */
export function feather(at, dir, up, l, w, a, b, lit = 0) {
  const side = unit([dir[1] * up[2] - dir[2] * up[1], dir[2] * up[0] - dir[0] * up[2], dir[0] * up[1] - dir[1] * up[0]]),
    N = 7,
    pos = [],
    ix = [],
    key = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N,
      half = w * Math.min(1, 0.35 + t * 2.6) * Math.sqrt(Math.max(0, 1 - t ** 4)) + 0.002;
    for (const [j, k] of [[-1, -0.16], [-0.12, 0.05], [0, 0.16], [0.12, 0.05], [1, -0.16]]) {
      /* конец пера чуть загнут вниз */
      pos.push(...at.map((v, q) => v + dir[q] * l * t + side[q] * half * j + up[q] * (k * half - t * t * l * 0.07)));
      key.push([t, Math.abs(j)]);
    }
    if (i < N) for (let j = 0; j < 4; j++) ix.push(i * 5 + j, i * 5 + j + 1, i * 5 + 5 + j, i * 5 + j + 1, i * 5 + 6 + j, i * 5 + 5 + j);
  }
  let q = 0;
  return paint(raw(pos, ix), () => {
    const [t, j] = key[q++];
    if (j === 0 && lit) return glow(STAR, lit * (0.4 + t));
    return mix(a, b, step(0.35, 1, t) * 0.8 + (j === 1 ? 0.15 : 0));
  }, [0.55, 0.05, 0.25, 2]);
}

/* Грудной плавник: рука, маховые перья веером и два ряда кроющих */
export function wingFin(s) {
  const m = p => [p[0] * s, p[1], p[2]],
    arm = smoothCurve([[0.35, 1.98, 0.6], [0.85, 2.05, 0.68], [1.55, 2.3, 0.75], [2.25, 2.78, 0.45], [2.85, 3.12, -0.1], [3.3, 3.2, -0.8]].map(m)),
    parts = [
      paint(tube(arm, t => 0.25 * (1 - t) ** 0.7 + 0.035, 30, 12, 0.9), (p, n) => mix(mix(SKY.side, SKY.back, step(-0.1, 0.6, n[1])), SKY.belly, step(-0.2, -0.8, n[1]) * 0.7), [0.46, 0, 0.12, 2]),
    ],
    up = unit(m([-0.2, 0.8, 0.62]));
  /* t0, t1 - откуда до куда по руке, l0, l1 - длина у корня и у конца */
  const row = (n, t0, t1, l0, l1, w, lift, a, b, lit) => {
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1),
        t = t0 + (t1 - t0) * k,
        p = arm.getPointAt(t).toArray(),
        out = 0.12 + k ** 1.6 * 0.75,
        l = l0 + (l1 - l0) * Math.sin(Math.min(1, k * 1.15) * 1.57),
        d = unit([s * out, -0.72 + k * 0.42, -0.95 + k * 0.35]);
      parts.push(feather(p.map((v, q) => v + up[q] * (lift - k * 0.015) + (q === 2 ? -0.03 : 0)), d, unit(up.map((v, q) => v + (q === 0 ? s * 0.12 * (i % 2 ? 1 : -1) * 0.3 : 0))), l, w, a, b, lit));
    }
  };
  row(20, 0.2, 0.995, 1.0, 1.65, 0.15, -0.02, SKY.back, WHITE, 0.9);
  row(17, 0.19, 0.95, 0.62, 0.9, 0.13, 0.05, SKY.side, SKY.belly, 0);
  row(15, 0.17, 0.9, 0.38, 0.5, 0.11, 0.1, SKY.back, SKY.side, 0);
  return parts;
}

/* Хвостовая лопасть: две половины с выемкой, по заднему краю перья */
export function fluke() {
  const at = [0, 3.5, -3.42],
    parts = [];
  for (const s of [1, -1]) {
    const front = smoothCurve([[0, 3.46, -3.25], [s * 0.55, 3.6, -3.35], [s * 1.15, 3.72, -3.8], [s * 1.5, 3.72, -4.35]]);
    parts.push(paint(tube(front, t => 0.13 * (1 - t) ** 0.8 + 0.02, 18, 9), (p, n) => mix(SKY.side, SKY.back, step(-0.2, 0.6, n[1])), [0.46, 0, 0.12, 2]));
    for (const [n, l, w, lift, a, b, lit] of [[11, 0.85, 0.12, 0, SKY.back, WHITE, 0.9], [9, 0.45, 0.11, 0.05, SKY.side, SKY.belly, 0]])
      for (let i = 0; i < n; i++) {
        const k = i / (n - 1),
          p = front.getPointAt(0.03 + k * 0.94).toArray();
        parts.push(feather([p[0], p[1] + lift, p[2]], unit([s * (0.1 + k * 0.45), 0.12, -1]), [0, 1, 0.12], l * (0.72 + 0.4 * Math.sin(k * 3.1)), w, a, b, lit));
      }
  }
  parts.push(feather([at[0], at[1] + 0.03, at[2]], [0, 0.12, -1], [0, 1, 0.12], 0.6, 0.12, SKY.back, SKY.belly));
  return parts;
}
