/**
 * Срастание форм для лепки: числа всех форм лежат подряд в одном массиве, расстояние считает один цикл без вызовов.
 * Формы строят sculpt-forms.js и beasts/pet-forms.js: { k, kind, n: [числа], d } - ширина стыка, вид, числа вида, свой расчет.
 */

/* Виды форм. OWN - расстояние считает функция d самой формы */
export const OWN = 0,
  BONE = 1,
  BLOB = 2,
  EGG = 3,
  SLAB = 4;

/* Чисел на форму: вид, k, вырез, затем до десяти чисел вида */
const STEP = 13;

/* Числа капсулы от [x, y, z] до [X, Y, Z] с радиусом от ra до rb: начало, направление, квадрат длины, радиусы */
export function capsule([x, y, z], [X, Y, Z], ra, rb) {
  const u = X - x,
    v = Y - y,
    w = Z - z;
  return [x, y, z, u, v, w, u * u + v * v + w * w || 1e-9, ra, rb - ra];
}

/* Срастить формы с местами ids в массиве a. each - не сращивать, а записать расстояние до каждой в этот массив */
function join(a, list, ids, px, py, pz, each) {
  let D = 9;
  for (let i = 0; i < ids.length; i++) {
    const o = ids[i],
      kind = a[o];
    let d;
    if (kind === OWN) d = list[o / STEP].d(px, py, pz);
    else {
      const e = px - a[o + 3],
        f = py - a[o + 4],
        g = pz - a[o + 5],
        A = a[o + 6],
        B = a[o + 7],
        C = a[o + 8];
      if (kind === BONE || kind === SLAB) {
        let t = (e * A + f * B + g * C) / a[o + 9];
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const q = f - B * t,
          r = g - C * t;
        let p = e - A * t;
        if (kind === SLAB) p /= a[o + 12];
        d = Math.sqrt(p * p + q * q + r * r) - a[o + 10] - a[o + 11] * t;
        if (kind === SLAB && a[o + 12] < 1) d *= a[o + 12];
      } else {
        const co = a[o + 9],
          si = a[o + 10];
        let X = e,
          Y = f * co,
          Z = g;
        if (kind === BLOB) ((X = e * co + f * si), (Y -= e * si));
        else ((Y -= g * si), (Z = g * co + f * si));
        X /= A;
        Y /= B;
        Z /= C;
        const m = Math.sqrt(X * X + Y * Y + Z * Z);
        X /= A;
        Y /= B;
        Z /= C;
        const n = Math.sqrt(X * X + Y * Y + Z * Z);
        d = n < 1e-6 ? -Math.min(A, B, C) : (m * (m - 1)) / n;
      }
    }
    if (each) {
      each[i] = d;
      continue;
    }
    const k = a[o + 1];
    if (a[o + 2] === 0) {
      const g = D - d,
        h = k - (g < 0 ? -g : g);
      if (g > 0) D = d;
      if (h > 0) D -= (h * h) / k / 4;
    } else {
      const g = D + d,
        h = k - (g < 0 ? -g : g);
      if (g < 0) D = -d;
      if (h > 0) D += (h * h) / k / 4;
    }
  }
  return D;
}

/* Расстояния до форм в середине кубика: общий рабочий массив */
let dist = new Float64Array(64);

/* Функция расстояния по списку форм. fold(x, y, z) - складки, считаются только у самой поверхности */
export function build(list, fold) {
  const a = new Float64Array(list.length * STEP);
  list.forEach((f, i) => a.set([f.kind || OWN, f.k, f.cut ? 1 : 0, ...(f.n || [])], i * STEP));
  if (dist.length < list.length) dist = new Float64Array(list.length);
  return part(a, list, Int32Array.from(list, (_, i) => i * STEP), fold);
}

/* Функция по части форм */
function part(a, list, ids, fold) {
  const f = fold
    ? (x, y, z) => {
        const d = join(a, list, ids, x, y, z, null);
        return d < 0.05 && d > -0.05 ? d + fold(x, y, z) : d;
      }
    : (x, y, z) => join(a, list, ids, x, y, z, null);
  /* Насколько складки сдвигают поверхность: запас при отборе кубов в sculpt() */
  f.loose = fold ? 0.02 : 0.004;
  /* Для кубика радиусом r вокруг точки хватает ближних форм: лепка идет в несколько раз быстрее */
  f.local = (x, y, z, r) => {
    join(a, list, ids, x, y, z, dist);
    let m = 9,
      n = 0;
    for (let i = 0; i < ids.length; i++) if (a[ids[i] + 2] === 0 && dist[i] < m) m = dist[i];
    const near = new Int32Array(ids.length);
    for (let i = 0; i < ids.length; i++) {
      const k = a[ids[i] + 1];
      if (a[ids[i] + 2] === 0 ? dist[i] < m + r * 2 + k * 1.5 : dist[i] < r * 1.5 + k) near[n++] = ids[i];
    }
    return part(a, list, n < ids.length ? near.slice(0, n) : ids, fold);
  };
  return f;
}
