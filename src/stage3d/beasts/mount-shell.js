/**
 * Накладки по телу: ткань, пластины и ремни ложатся на зверя лучами снаружи и не проваливаются внутрь.
 */
import { PLAIN, strand } from './mount-bag.js';

/* Точка поверхности f с отступом off по лучу из o в сторону d. L - откуда начинать снаружи */
export function cast(f, o, d, off, L = 1.1) {
  const l = Math.hypot(...d);
  let t = L;
  for (let i = 0; i < 14; i++) {
    const s = f(o[0] + (d[0] / l) * t, o[1] + (d[1] / l) * t, o[2] + (d[2] / l) * t) - off;
    if (s < 0.002) break;
    t -= s * 0.95;
    if (t < 0.02) break;
  }
  return o.map((v, i) => v + (d[i] / l) * t);
}

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/* Пластина nu на nv клеток. ray(u, v) = [центр, направление], u и v от 0 до 1. off - отступ, число или f(u, v).
   Края загнуты к телу. Возвращает линии краев для канта: { top, bottom, left, right } */
export function shell(bag, f, ray, nu, nv, q, { off = 0.02, L = 1.1, fold = 0.75, grain = 0 } = {}) {
  const at = typeof off === 'number' ? () => off : off,
    P = [],
    out = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const [o, d] = ray(i / nu, j / nv),
        l = Math.hypot(...d),
        a = at(i / nu, j / nv);
      P.push(cast(f, o, d, a, L));
      out.push([d.map(v => v / l), a]);
    }
  /* Края темнее середины: деталь выглядит рисованной */
  const tone = [0.62, 0.78, 1, 1.12].map(v => q.c.clone().multiplyScalar(v));
  /* Рядов за краем: у толстой накладки отдельная стенка со своей нормалью, у тонкой край просто загнут */
  const E = typeof off === 'number' ? 1 : 2,
    lim = (x, n) => Math.max(0, Math.min(n, x)),
    id = (i, j) => lim(j, nv) * (nu + 1) + lim(i, nu),
    from = bag.at(),
    W = nu + 1 + E * 2;
  for (let j = -E; j <= nv + E; j++)
    for (let i = -E; i <= nu + E; i++) {
      const c = id(i, j),
        x = lim(i, nu),
        y = lim(j, nv),
        a = P[id(x + 1, y)].map((v, n) => v - P[id(x - 1, y)][n]),
        b = P[id(x, y + 1)].map((v, n) => v - P[id(x, y - 1)][n]),
        [D, h] = out[c],
        wall = E > 1 && c >= 0 && (i !== x || j !== y),
        deep = i < 1 - E || j < 1 - E || i > nu - 1 + E || j > nv - 1 + E ? (E > 1 || i !== x || j !== y ? h * (E > 1 ? 1 : fold) + 0.015 : 0) : 0;
      let n = cross(a, b);
      const s = n[0] * D[0] + n[1] * D[1] + n[2] * D[2] < 0 ? -1 : 1;
      if (wall) n = a.map((v, m) => (Math.sign(i - x) * v) / (Math.hypot(...a) || 1) + (Math.sign(j - y) * b[m]) / (Math.hypot(...b) || 1));
      const l = (Math.hypot(...n) || 1) * (wall ? 1 : s);
      bag.point(P[c].map((v, m) => v - D[m] * deep), n.map(v => v / l), nu > 2 ? tone[Math.min(3, x, nu - x, y, nv - y)] : q.c, grain ? (i / nu) * grain : PLAIN, grain ? (j / nv) * grain : PLAIN, q);
      if (i < nu + E && j < nv + E) {
        const v = from + (j + E) * W + i + E;
        if (s > 0) bag.face(v, v + 1, v + W, v + 1, v + W + 1, v + W);
        else bag.face(v, v + W, v + 1, v + 1, v + W, v + W + 1);
      }
    }
  const line = (n, g) => Array.from({ length: n + 1 }, (_, i) => P[g(i)]);
  return { top: line(nu, i => id(i, 0)), bottom: line(nu, i => id(i, nv)), left: line(nv, i => id(0, i)), right: line(nv, i => id(nu, i)), at: (i, j) => P[id(i, j)] };
}

/* Кант: шнур по точкам */
export const cord = (bag, points, q, r = 0.014, n = points.length - 1, sides = 3) =>
  strand(bag, points, q, () => ({ r }), { n, sides, grain: 0, up: [0.13, 0.31, 0.94] });

/* Кант по всему краю пластины */
export function hem(bag, s, q, r = 0.014, sides = ['top', 'bottom', 'left', 'right']) {
  for (const k of sides) cord(bag, s[k], q, r);
}
