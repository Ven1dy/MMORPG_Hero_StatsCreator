/**
 * Заготовки для лепки скакунов: нога с суставами, место на голове, посадка деталей на поверхность.
 */
import { bone, egg } from './mount-field.js';

export const mix = (a, b, t) => a + (b - a) * t;
export const mix3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const ramp = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* Точка места at = { c, a }: из местных координат в мировые. z вдоль носа, y ко лбу */
export const placeOf = ({ c, a }) => {
  const co = Math.cos(a),
    si = Math.sin(a);
  return ([x, y, z]) => [c[0] + x, c[1] + y * co - z * si, c[2] + y * si + z * co];
};

/* Нога ниже плеча: j - суставы [верх, колено, путо, копыто], w - толщина, back - скакательный сустав */
export function limb([top, knee, fet, hoof], w = 1, back = 0) {
  const dy = fet[1] - knee[1],
    dz = fet[2] - knee[2],
    l = Math.hypot(dy, dz),
    rear = (p, m) => [p[0], p[1] - (dz / l) * m, p[2] + (dy / l) * m],
    belly = mix3(top, knee, 0.42),
    out = [
      bone(top, belly, 0.17 * w, (back ? 0.128 : 0.118) * w, 0.08),
      bone(belly, knee, (back ? 0.128 : 0.118) * w, (back ? 0.07 : 0.08) * w, 0.06),
      egg(rear(mix3(top, knee, 0.24), 0.05), [0.1 * w, 0.17 * w, 0.12 * w], 0.08),
      egg(knee, [0.082 * w, 0.105 * w, 0.09 * w], 0.05),
      bone(knee, fet, 0.06 * w, 0.053 * w, 0.05),
      bone(rear(mix3(knee, fet, 0.1), 0.05), rear(mix3(knee, fet, 0.9), 0.042), 0.036 * w, 0.034 * w, 0.03),
      egg(fet, [0.068 * w, 0.072 * w, 0.074 * w], 0.04),
      egg(rear(fet, 0.05), [0.045 * w, 0.045 * w, 0.04 * w], 0.04),
      bone(fet, hoof, 0.055 * w, 0.066 * w, 0.03),
    ];
  if (back) {
    /* пяточный бугор и ахиллово сухожилие */
    const heel = [knee[0], knee[1] + 0.09 * w, knee[2] - 0.085 * w];
    out.push(bone(knee, heel, 0.062 * w, 0.04 * w, 0.05), bone(heel, rear(mix3(top, knee, 0.45), 0.07), 0.028 * w, 0.05 * w, 0.05));
  }
  return out;
}

/* Наклон поверхности f в точке p */
export function slopeAt(f, [x, y, z], e = 0.01) {
  const a = f(x + e, y - e, z - e),
    b = f(x - e, y - e, z + e),
    c = f(x - e, y + e, z - e),
    d = f(x + e, y + e, z + e),
    n = [a - b - c + d, c + d - a - b, b + d - a - c],
    l = Math.hypot(...n) || 1;
  return n.map(v => v / l);
}

/* Подвинуть точку p на поверхность f с отступом off */
export function settle(f, p, off = 0, steps = 5) {
  let q = p;
  for (let i = 0; i < steps; i++) {
    const s = f(...q) - off;
    if (Math.abs(s) < 0.002) break;
    const n = slopeAt(f, q);
    q = q.map((v, j) => v - n[j] * s * 0.95);
  }
  return q;
}

/* Вытолкнуть точку наружу, если она ближе off к поверхности */
export const outside = (f, p, off) => (f(...p) < off ? settle(f, p, off, 3) : p);
