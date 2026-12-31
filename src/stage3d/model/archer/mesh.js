/**
 * Сетки лучника: поверхность по функции, протяжка профиля вдоль линии, сглаживание нормалей на швах.
 */
import { T } from '../../kit/three.js';

const V = T.Vector3;

/* Усреднить нормали совпавших вершин: шов сетки не виден. Острые ребра (угол больше 75 градусов) остаются */
function weld(g) {
  const p = g.attributes.position.array,
    n = g.attributes.normal.array,
    seen = new Map();
  for (let i = 0; i < p.length; i += 3) {
    const k = ((Math.round(p[i] * 5e3) + 65536) * 131072 + Math.round(p[i + 1] * 5e3) + 65536) * 131072 + Math.round(p[i + 2] * 5e3) + 65536,
      had = seen.get(k);
    /* Список нужен, только когда вершины совпали */
    if (had === undefined) seen.set(k, i);
    else if (typeof had === 'number') seen.set(k, [had, i]);
    else had.push(i);
  }
  for (const ids of seen.values()) {
    if (typeof ids === 'number') continue;
    let x = 0,
      y = 0,
      z = 0;
    for (const i of ids) ((x += n[i]), (y += n[i + 1]), (z += n[i + 2]));
    const l = Math.sqrt(x * x + y * y + z * z);
    if (l < 0.25 * ids.length) continue;
    ((x /= l), (y /= l), (z /= l));
    for (const i of ids) if (n[i] * x + n[i + 1] * y + n[i + 2] * z > 0.25) ((n[i] = x), (n[i + 1] = y), (n[i + 2] = z));
  }
  return g;
}

/* Сетка из строк точек. shade(j, i) - запеченная тень в столбце j строки i: 1 светло, 0 черно */
export function rowsGeometry(rows, shade) {
  const n = rows[0].length,
    count = n * rows.length,
    p = new Float32Array(count * 3),
    uv = new Float32Array(count * 2),
    col = new Float32Array(count * 3).fill(1),
    ix = new Uint32Array((n - 1) * (rows.length - 1) * 6),
    mid = rows[rows.length >> 1],
    us = [0];
  let v = 0,
    k = 0,
    q = 0;
  for (let j = 1; j < n; j++) us.push(us[j - 1] + mid[j].distanceTo(mid[j - 1]));
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (i) v += row[n >> 1].distanceTo(rows[i - 1][n >> 1]);
    for (let j = 0; j < n; j++, k++) {
      p[k * 3] = row[j].x;
      p[k * 3 + 1] = row[j].y;
      p[k * 3 + 2] = row[j].z;
      uv[k * 2] = us[j];
      uv[k * 2 + 1] = v;
      if (shade) col[k * 3] = col[k * 3 + 1] = col[k * 3 + 2] = Math.max(0.05, shade(j, i));
      if (i === rows.length - 1 || j === n - 1) continue;
      ix[q++] = k;
      ix[q++] = k + 1;
      ix[q++] = k + n;
      ix[q++] = k + 1;
      ix[q++] = k + n + 1;
      ix[q++] = k + n;
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  g.setIndex(new T.BufferAttribute(ix, 1));
  g.computeVertexNormals();
  return weld(g);
}

/* Развернуть сетку, если нормали смотрят внутрь: запекание затенения в shade.js берет сторону по нормали.
   out(i) - направление наружу в вершине с номером i */
export function outward(g, out) {
  const n = g.attributes.normal.array,
    ix = g.index.array;
  let sum = 0;
  for (let i = 0; i < n.length; i += 3) {
    const o = out(i / 3);
    sum += n[i] * o.x + n[i + 1] * o.y + n[i + 2] * o.z;
  }
  if (sum >= 0) return g;
  for (let i = 0; i < n.length; i++) n[i] = -n[i];
  for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
  return g;
}

/* Сетка строк, выпуклая наружу: внутри находится середина каждой строки */
export function shell(rows, shade) {
  const n = rows[0].length,
    mid = rows.map(r => r.reduce((s, p) => s.add(p), new V()).divideScalar(n)),
    d = new V();
  return outward(rowsGeometry(rows, shade), i => d.subVectors(rows[(i / n) | 0][i % n], mid[(i / n) | 0]));
}

/* Поверхность f(u, v) -> точка, u и v от 0 до 1; shade(u, v) - запеченная тень */
export function surface(nu, nv, f, shade) {
  const rows = [];
  for (let i = 0; i <= nv; i++) {
    const r = [];
    for (let j = 0; j <= nu; j++) r.push(f(j / nu, i / nv));
    rows.push(r);
  }
  return shell(rows, shade && ((j, i) => shade(j / nu, i / nv)));
}

/* Протянуть профиль [[вбок, наружу], ...] вдоль линии. line - точки { p, n }: место и нормаль поверхности.
   size(t) - множитель профиля, closed - линия замкнута */
export function sweep(line, profile, { closed = false, size = () => 1 } = {}) {
  const N = line.length,
    rows = [],
    t = new V(),
    s = new V(),
    /* Обход профиля против часовой стрелки дает нормали наружу */
    turn = profile.reduce((a, [x, y], i) => a + x * profile[(i + 1) % profile.length][1] - y * profile[(i + 1) % profile.length][0], 0),
    form = turn < 0 ? [...profile].reverse() : profile;
  for (let i = 0; i < N + (closed ? 1 : 0); i++) {
    const c = line[i % N],
      a = line[closed ? (i + N - 1) % N : Math.max(0, i - 1)],
      b = line[closed ? (i + 1) % N : Math.min(N - 1, i + 1)],
      k = size(i / (N - 1));
    t.subVectors(b.p, a.p).normalize();
    s.crossVectors(c.n, t).normalize();
    rows.push(form.map(([x, y]) => c.p.clone().addScaledVector(s, x * k).addScaledVector(c.n, y * k)));
  }
  return rowsGeometry(rows);
}

/* Профили. Шнур: овал шириной w и высотой h, виден со всех сторон */
export const cordProfile = (w, h = w, seg = 5) =>
  Array.from({ length: seg + 1 }, (_, i) => {
    const a = (i / seg) * Math.PI * 2;
    return [Math.cos(a) * w, Math.sin(a) * h];
  });

/* Кант на поверхности: три грани без невидимой изнанки. Жилка: две грани */
export const rimProfile = (w, h = w) => [
  [-w, -h * 0.4],
  [-w * 0.6, h * 0.8],
  [w * 0.6, h * 0.8],
  [w, -h * 0.4],
];

export const veinProfile = (w, h = w) => [
  [-w, -h * 0.3],
  [0, h],
  [w, -h * 0.3],
];

export const strapProfile = (w, h) => [
  [-w, -h * 0.4],
  [-w * 0.94, h],
  [w * 0.94, h],
  [w, -h * 0.4],
];
