/**
 * Пластина с толщиной и фаской по поверхности.
 */
import { lerp } from '../../../core/math.js';
import { T } from '../../kit/three.js';
import { normalAt } from './surfaces.js';

export function geometry(p, uv, ix) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}

/* Деления от a до b с узкой полосой фаски у краев и парой близких линий на каждом изломе */
function stops(a, b, n, edge, breaks = []) {
  const r = [a, a + edge];
  for (let i = 1; i < n; i++) r.push(lerp(a + edge, b - edge, i / n));
  r.push(b - edge, b);
  for (const c of breaks) r.push(c - 0.018, c, c + 0.018);
  return [...new Set(r)].sort((x, y) => x - y);
}

/* Положение и нормаль верха пластины. Берутся с готовой сетки, поэтому кант и узор лежат точно на гранях */
export function topOf(at, s, t) {
  const m = at.mesh;
  if (!m) return { p: at(s, t), n: normalAt(at, s, t) };
  const find = (a, v) => {
      let i = 0;
      while (i < a.length - 2 && v > a[i + 1]) i++;
      return [i, Math.min(1, Math.max(0, (v - a[i]) / (a[i + 1] - a[i])))];
    },
    [i, x] = find(m.S, s),
    [j, y] = find(m.V, t),
    w = m.S.length,
    k = j * w + i,
    mix = a => a[k].clone().lerp(a[k + 1], x).lerp(a[k + w].clone().lerp(a[k + w + 1], x), y);
  return { p: mix(m.P), n: mix(m.N).normalize() };
}

/* Точки сетки и нормали по соседям. На острых концах нормаль берется у предыдущего ряда */
function grid(at, S, V, loop) {
  const P = [],
    N = [],
    w = S.length,
    h = V.length,
    sign = at.sign || 1;
  for (const t of V) for (const s of S) P.push(at(s, t));
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const l = loop && i === 0 ? w - 2 : Math.max(0, i - 1),
        r = loop && i === w - 1 ? 1 : Math.min(w - 1, i + 1),
        row = q => P[q * w + r].clone().sub(P[q * w + l]);
      let ds = row(j);
      const dt = P[Math.min(h - 1, j + 1) * w + i].clone().sub(P[Math.max(0, j - 1) * w + i]);
      if (ds.lengthSq() < 1e-7) ds = row(j ? j - 1 : 1);
      N.push(dt.cross(ds).normalize().multiplyScalar(sign));
    }
  return { P, N };
}

/* Пластина: thick толщина, bevel ширина фаски, lift(s, t) рельеф, nu и nv дробность,
   creaseS и creaseT изломы, loop - замкнута по s */
export function shell(at, o = {}) {
  const { thick = 0.016, bevel = 0.012, nu = 14, nv = 10, loop, lift } = o,
    w = at(-0.5, 0.5).distanceTo(at(0, 0.5)) * 2 || 0.1,
    h = at(0, 0.25).distanceTo(at(0, 0.75)) * 2 || 0.1,
    S = stops(-1, 1, nu, loop ? 0 : Math.min(0.12, bevel / w), o.creaseS),
    V = stops(0, 1, nv, Math.min(0.12, bevel / h), o.creaseT),
    { P, N } = grid(at, S, V, loop),
    W = S.length,
    H = V.length,
    p = [],
    uv = [],
    ix = [],
    top = [];
  /* Ряды с повтором крайних: стенка внутрь, скос, верх */
  const rows = [0, ...V.keys(), H - 1],
    cols = loop ? [...S.keys()] : [0, ...S.keys(), W - 1],
    n = cols.length,
    rise = (k, i, last) => (k === 0 || k === last ? -0.4 : i === 0 || i === last - 2 ? 0.45 : 1);
  rows.forEach((j, a) =>
    cols.forEach((i, b) => {
      const k = Math.min(rise(a, j, H + 1), loop ? 1 : rise(b, i, W + 1)),
        q = j * W + i,
        v = P[q].clone().addScaledVector(N[q], k * thick + (lift ? lift(S[i], V[j]) : 0));
      if (k > 0) top[q] = v;
      p.push(v.x, v.y, v.z);
      uv.push((S[i] * w) / 0.8, (V[j] * h) / 0.8);
      if (a < rows.length - 1 && b < n - 1) {
        const c = a * n + b,
          f = [c, c + n, c + 1, c + 1, c + n, c + n + 1];
        ix.push(...(at.sign < 0 ? f.reverse() : f));
      }
    }),
  );
  at.mesh = { S, V, P: top, N };
  const g = geometry(p, uv, ix);
  if (loop) weld(g, n);
  return g;
}

/* Сгладить шов замкнутой пластины */
function weld(g, n) {
  const a = g.attributes.normal,
    u = new T.Vector3(),
    v = new T.Vector3();
  for (let i = 0; i < a.count; i += n) {
    u.fromBufferAttribute(a, i).add(v.fromBufferAttribute(a, i + n - 1)).normalize();
    a.setXYZ(i, u.x, u.y, u.z);
    a.setXYZ(i + n - 1, u.x, u.y, u.z);
  }
}
