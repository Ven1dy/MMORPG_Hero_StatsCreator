/**
 * Полосы на пластине: кант по краю, гравировка, а также место для камня или заклепки.
 */
import { vec3 } from '../../kit/math.js';
import { T } from '../../kit/three.js';
import { geometry, topOf } from './shell.js';
import { normalAt } from './surfaces.js';

/* Сечение канта: трапеция */
const BAR = [
  [-1, -0.5],
  [-0.62, 1],
  [0.62, 1],
  [1, -0.5],
];
/* Тонкой линии хватает двух граней */
const ROOF = [
  [-1, -0.3],
  [0, 1],
  [1, -0.3],
];

/* Полоса по поверхности через точки [s, t]: w полуширина, h высота (числа или функции от 0..1).
   Грани плоские поперек и гладкие вдоль. loop - замкнуть, lift - подъем */
export function strip(at, path, o = {}) {
  const { w = 0.012, h = 0.008, loop, lift = 0.001, cut = typeof w === 'number' && w >= 0.0075 ? BAR : ROOF } = o,
    T0 = path.map(([s, t]) => topOf(at, s, t));
  return ribbon(
    T0.map(v => v.p.addScaledVector(v.n, lift)),
    T0.map(v => v.n),
    { w, h, loop, cut },
  );
}

export function ribbon(P, N, { w, h, loop, cut = BAR }) {
  const n = P.length,
    p = [],
    uv = [],
    ix = [],
    f = v => (typeof v === 'function' ? v : () => v),
    W = f(w),
    H = f(h),
    m = cut.length - 1;
  let run = 0;
  for (let i = 0; i < n; i++) {
    const a = P[loop ? (i + n - 1) % n : Math.max(0, i - 1)],
      b = P[loop ? (i + 1) % n : Math.min(n - 1, i + 1)],
      side = N[i].clone().cross(b.clone().sub(a)).normalize(),
      k = i / (n - 1);
    if (i) run += P[i].distanceTo(P[i - 1]);
    for (let j = 0; j < m; j++)
      for (const [x, y] of [cut[j], cut[j + 1]]) {
        const v = P[i].clone().addScaledVector(side, x * W(k)).addScaledVector(N[i], y * H(k));
        p.push(v.x, v.y, v.z);
        uv.push(run / 0.8, (j / m) * 0.05);
      }
  }
  for (let i = 0; i < (loop ? n : n - 1); i++)
    for (let j = 0; j < m; j++) {
      const a = i * m * 2 + j * 2,
        b = ((i + 1) % n) * m * 2 + j * 2;
      ix.push(a, b, a + 1, a + 1, b, b + 1);
    }
  return geometry(p, uv, ix);
}

/* Точки вдоль края: 't' верх, 'b' низ, 'l' и 'r' бока, 'all' весь контур. Идут по узлам сетки пластины */
export function edge(at, which) {
  const tight = (a, i) => (i > 0 && a[i] - a[i - 1] < 0.019) !== (i < a.length - 1 && a[i + 1] - a[i] < 0.019),
    thin = a => a.filter((v, i) => i === 0 || i === a.length - 1 || !(i === 1 || i === a.length - 2 || tight(a, i))),
    { S, V } = at.mesh || { S: [-1, 0, 1], V: [0, 0.5, 1] },
    s = thin(S),
    t = thin(V),
    back = a => a.slice().reverse(),
    sides = { t: s.map(x => [x, 0]), r: t.map(y => [1, y]), b: back(s).map(x => [x, 1]), l: back(t).map(y => [-1, y]) };
  if (which === 'all') return ['t', 'r', 'b', 'l'].flatMap(k => sides[k].slice(0, -1));
  return [...which].flatMap((k, i) => sides[k].slice(i ? 1 : 0));
}

/* Поставить плоскую форму (лицо +z, верх +y) на поверхность: матрица места */
export function place(at, s, t, o = {}) {
  const { p, n: z } = topOf(at, s, t),
    y = topOf(at, s, Math.max(0, t - 0.04)).p.sub(topOf(at, s, Math.min(1, t + 0.04)).p),
    x = y.clone().cross(z).normalize();
  y.copy(z).cross(x);
  const m = new T.Matrix4().makeBasis(x, y, z).setPosition(p.addScaledVector(z, o.lift || 0));
  if (o.turn) m.multiply(new T.Matrix4().makeRotationZ(o.turn));
  if (o.scale) m.multiply(new T.Matrix4().makeScale(...[o.scale].flat().concat(o.scale, o.scale).slice(0, 3)));
  return m;
}

/* Плоские оси на пластине: (x, y) в единицах мира от точки s0, t0 -> [s, t]. k - масштаб рисунка */
export function flat(at, s0, t0, k = 1) {
  const e = 0.01,
    P = at(s0, t0),
    n = normalAt(at, s0, t0),
    up = vec3(0, 1, 0).addScaledVector(n, -n.y).normalize(),
    side = up.clone().cross(n),
    xy = v => [v.dot(side), v.dot(up)],
    keep = (v, a, b) => Math.min(b, Math.max(a, v));
  return (x, y) => {
    let s = s0,
      t = t0;
    for (let i = 0; i < 5; i++) {
      const o = at(s, t),
        [px, py] = xy(o.clone().sub(P)),
        [a, c] = xy(at(s + e, t).sub(o)),
        [b, d] = xy(at(s, t + e).sub(o)),
        det = a * d - b * c || 1e-9,
        ex = (x * k - px) * e,
        ey = (y * k - py) * e;
      s = keep(s + (ex * d - ey * b) / det, -0.98, 0.98);
      t = keep(t + (ey * a - ex * c) / det, 0.02, 0.98);
    }
    return [s, t];
  };
}

/* Часть готовой пластины с подъемом: ложится на ее рельеф. S и V - пределы по s и t, числа или функции другой оси */
export function over(at, S, V, off) {
  const f = v => (typeof v === 'function' ? v : () => v),
    [s0, s1, t0, t1] = [...S, ...V].map(f);
  const r = (s, t) => {
    const a = s0(t) + ((s1(t) - s0(t)) * (s + 1)) / 2,
      { p, n } = topOf(at, a, t0(a) + (t1(a) - t0(a)) * t);
    return p.addScaledVector(n, off(s, t));
  };
  r.sign = at.sign;
  return r;
}
