/**
 * Рельефная голова льва: выпуклая морда и два ряда прядей гривы. Лицо +z, радиус гривы 1.
 */
import { TAU, vec3 } from '../../kit/math.js';
import { geometry } from './shell.js';
import { ribbon } from './strip.js';

const hill = (x, y, a, b, w, h = w) => Math.exp(-(((x - a) / w) ** 2) - ((y - b) / h) ** 2);

/* Валик вдоль отрезка от a до b шириной w */
const bar = (x, y, a, b, w) => {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    k = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.exp(-((x - a[0] - dx * k) ** 2 + (y - a[1] - dy * k) ** 2) / (w * w));
};

/* Высота морды: u и v от -1 до 1. Брови скошены к носу, нос широкий, подушки морды выступают */
function height(x, v) {
  const u = Math.abs(x),
    r = Math.min(1, Math.hypot(u, v));
  return (
    0.5 * Math.sqrt(1 - r * r) +
    0.2 * bar(u, v, [0.16, 0.16], [0.62, 0.4], 0.12) -
    0.26 * bar(u, v, [0.24, 0.02], [0.52, 0.14], 0.085) +
    0.2 * bar(u, v, [0, 0.55], [0, -0.1], 0.14) -
    0.07 * hill(u, v, 0, 0.72, 0.05, 0.25) +
    0.27 * bar(u, v, [0, -0.2], [0.13, -0.17], 0.1) +
    0.3 * hill(u, v, 0.25, -0.48, 0.22, 0.19) -
    0.3 * bar(u, v, [0, -0.36], [0, -0.62], 0.05) -
    0.2 * bar(u, v, [0, -0.68], [0.36, -0.74], 0.06) +
    0.16 * hill(u, v, 0, -0.88, 0.2, 0.1)
  );
}

function face() {
  const n = 40,
    R = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
    p = [],
    ix = [];
  R.forEach((r, j) => {
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU,
        u = Math.sin(a) * r,
        v = Math.cos(a) * r;
      p.push(u * 0.5 * (1 - 0.18 * Math.max(0, -v)), v * 0.6 - 0.04, r === 1 ? 0 : 0.1 + height(u, v));
      if (j && i < n) {
        const c = j * (n + 1) + i,
          b = c - n - 1;
        ix.push(b, c + 1, c, b, b + 1, c + 1);
      }
    }
  });
  return geometry(p, new Array((p.length / 3) * 2).fill(0), ix);
}

/* Прядь от морды наружу с изгибом вниз */
function lock(a, from, to, w, z) {
  const side = Math.sin(a) > 0 ? 1 : -1,
    at = (k, h) => {
      const r = from + (to - from) * k,
        q = a + side * k * k * 0.24 * Math.abs(Math.sin(a));
      return vec3(Math.sin(q) * r * 0.94, Math.cos(q) * r - 0.02, h);
    },
    P = [at(0, z), at(0.35, z + 0.08), at(0.7, z + 0.02), at(1, z - 0.12)];
  return ribbon(P, P.map(() => vec3(0, 0, 1)), {
    w: k => w * (0.7 + 0.6 * Math.sin(k * 3.1)) * (1 - k ** 3) + 0.002,
    h: k => 0.15 * (1 - k * 0.7),
    cut: [[-1, -0.3], [0, 1], [1, -0.3]],
  });
}

let ready;

/* Список форм головы */
export function lion() {
  if (ready) return ready;
  ready = [face()];
  for (let i = 0; i < 18; i++) {
    const a = ((i + 0.5) / 18) * TAU;
    ready.push(lock(a, 0.42, i % 2 ? 1.02 : 0.9, 0.12, 0.05), lock(a + 0.17, 0.38, 0.72, 0.1, 0.2));
  }
  /* Уши */
  for (const x of [-1, 1]) ready.push(lock(x * 0.62, 0.45, 0.78, 0.17, 0.36));
  return ready;
}
