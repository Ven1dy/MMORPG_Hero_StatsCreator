/**
 * Полотно доспеха: сетка по функции точки с толщиной, подвернутым краем и затенением в цвете вершин.
 */
import { T } from '../../kit/three.js';

/* Нормали сетки по соседним точкам. closed - края по u сшиты */
function gridNormals(P, nu, nv, closed) {
  const N = [],
    a = new T.Vector3(),
    b = new T.Vector3();
  const at = (i, j) => P[j * (nu + 1) + (closed ? (i + nu) % nu : Math.min(nu, Math.max(0, i)))];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      a.subVectors(at(i + 1, j), at(i - 1, j));
      b.subVectors(at(i, Math.min(nv, j + 1)), at(i, Math.max(0, j - 1)));
      const n = new T.Vector3().crossVectors(a, b);
      N.push(n.lengthSq() > 1e-14 ? n.normalize() : n.set(0, 0, 0));
    }
  for (let k = 0; k < N.length; k++) if (!N[k].lengthSq()) N[k].copy(N[k + nu + 1] || N[k - nu - 1] || N[0]).normalize();
  return N;
}

/* Смотрят ли нормали внутрь */
function inward(P, N, out) {
  if (out === 'back') return true; // пластина: порядок обхода известен
  const c = new T.Vector3();
  if (!out) P.forEach(p => c.addScaledVector(p, 1 / P.length));
  const d = Array.isArray(out) ? new T.Vector3(...out) : null;
  let s = 0;
  P.forEach(
    (p, i) =>
      (s += d
        ? N[i].dot(d)
        : out
          ? N[i].x * p.x + N[i].z * p.z
          : N[i].x * (p.x - c.x) + N[i].y * (p.y - c.y) + N[i].z * (p.z - c.z)),
  );
  return s < 0;
}

/* f(u, v) - точка [x, y, z], u и v от 0 до 1. thick - толщина внутрь, shade(u, v, p) - яркость,
   inner - яркость изнанки, out - куда лицо: 'axis' от оси тела, вектор, иначе от середины детали, us - своя разбивка по u,
   map(u, v, длина, ширина) - координаты текстуры, raise - подъем по нормали */
export function sheet(f, o = {}) {
  const { nv = 12, thick = 0, shade = () => 1, inner = 0.4, closed = false, out, us, map, raise = 0 } = o,
    nu = us ? us.length - 1 : o.nu || 24;
  const P = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(new T.Vector3(...f(us ? us[i] : i / nu, j / nv)));
  const N = gridNormals(P, nu, nv, closed);
  const flip = inward(P, N, out);
  if (flip) N.forEach(n => n.negate());
  if (raise) P.forEach((p, i) => p.addScaledVector(N[i], raise));
  const row = nu + 1,
    mid = (nv >> 1) * row;
  let lu = 0,
    lv = 0;
  for (let i = 0; i < nu; i++) lu += P[mid + i].distanceTo(P[mid + i + 1]);
  for (let j = 0; j < nv; j++) lv += P[j * row + (nu >> 1)].distanceTo(P[(j + 1) * row + (nu >> 1)]);
  const b = buffer();
  const layer = (depth, sign, k, d) => {
    const s = b.p.length / 3;
    P.forEach((p, n) => {
      const i = n % row,
        j = (n / row) | 0,
        q = N[n];
      b.p.push(p.x - q.x * depth, p.y - q.y * depth, p.z - q.z * depth);
      b.n.push(q.x * sign, q.y * sign, q.z * sign);
      const u = us ? us[i] : i / nu;
      b.uv.push(...(map ? map(u, j / nv, lu, lv) : [u * lu, (j / nv) * lv]));
      const c = shade(u, j / nv, p) * k;
      b.c.push(c, c, c);
    });
    const straight = sign > 0 !== flip;
    for (let j = 0; j < nv; j += d)
      for (let i = 0; i < nu; i += d) {
        const a = s + j * row + i,
          r = a + d,
          t = a + d * row,
          x = t + d;
        straight ? b.ix.push(a, r, t, r, x, t) : b.ix.push(a, t, r, r, t, x);
      }
  };
  layer(0, 1, 1, 1);
  if (thick) {
    layer(thick, -1, inner, nu % 2 || nv % 2 ? 1 : 2); // изнанка вдвое реже
    const edge = [];
    for (let i = 0; i <= nu; i++) edge.push(i);
    if (closed) {
      hem(b, edge, P, N, thick);
      hem(
        b,
        edge.map(i => nv * row + i),
        P,
        N,
        thick,
      );
    } else {
      for (let j = 1; j <= nv; j++) edge.push(j * row + nu);
      for (let i = nu - 1; i >= 0; i--) edge.push(nv * row + i);
      for (let j = nv - 1; j >= 0; j--) edge.push(j * row);
      hem(b, edge, P, N, thick);
    }
  }
  return finish(b);
}

/* Торец между лицом и изнанкой */
function hem(b, list, P, N, thick) {
  const s = b.p.length / 3,
    out = new T.Vector3(),
    t = new T.Vector3();
  list.forEach((k, i) => {
    t.subVectors(P[list[Math.min(list.length - 1, i + 1)]], P[list[Math.max(0, i - 1)]]);
    out.crossVectors(t, N[k]).normalize();
    for (const d of [0, 1]) {
      b.p.push(P[k].x - N[k].x * thick * d, P[k].y - N[k].y * thick * d, P[k].z - N[k].z * thick * d);
      b.n.push(out.x, out.y, out.z);
      b.uv.push(i * 0.02, d * 0.02);
      b.c.push(0.8, 0.8, 0.8);
    }
    if (i) b.ix.push(s + 2 * i - 2, s + 2 * i - 1, s + 2 * i, s + 2 * i, s + 2 * i - 1, s + 2 * i + 1);
  });
}

export const buffer = () => ({ p: [], n: [], uv: [], c: [], ix: [] });

export function finish(b) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(b.uv, 2));
  if (b.c.length) g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3));
  g.setIndex(b.ix);
  return g;
}
