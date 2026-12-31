/**
 * Быстрая функция расстояния для крупных зверей: формы хранятся числами, далекие отбрасываются по охватывающему шару.
 * Замена blend() из model/sculpt-forms.js, результат понимает sculpt().
 */

/* mir - форма отражена на сторону x < 0, s и cx - сжатие поперек, co и si - наклон, R - радиус охвата */
const base = { k: 0.05, cut: false, mir: false, s: 1, cx: 0, co: 1, si: 0, l: 0, u: 0, v: 0, w: 0, ra: 0, dr: 0, a: 1, b: 1, e: 1 };

/* Капсула от a до b, радиус от ra до rb, k - ширина стыка */
export const bone = (a, b, ra, rb, k = 0.05) => {
  const [u, v, w] = b.map((q, i) => q - a[i]),
    l = u * u + v * v + w * w || 1e-9;
  return sized({ ...base, k, x: a[0], y: a[1], z: a[2], u, v, w, l, ra, dr: rb - ra, R: 0, X: 0, Y: 0, Z: 0 });
};

/* Эллипсоид с наклоном a в плоскости y-z: ось z клонится вниз */
export const egg = (c, r, k = 0.05, a = 0) =>
  sized({ ...base, k, x: c[0], y: c[1], z: c[2], a: r[0], b: r[1], e: r[2], co: Math.cos(a), si: Math.sin(a), R: 0, X: 0, Y: 0, Z: 0 });

/* Середина и радиус шара, в котором лежит форма */
function sized(f) {
  f.X = f.x + f.u / 2;
  f.Y = f.y + f.v / 2;
  f.Z = f.z + f.w / 2;
  f.R = f.l ? Math.sqrt(f.l) / 2 + Math.max(f.ra, f.ra + f.dr) : Math.max(f.a, f.b, f.e) + 0.03;
  return f;
}

export const cut = f => ({ ...f, cut: true });
export const pair = f => ({ ...f, mir: true });
export const slim = (f, s, cx = 0) => ({ ...f, s, cx });

/* Повернуть форму вокруг поперечной оси и поставить в точку c */
export function tilt(f, c, a) {
  const co = Math.cos(a),
    si = Math.sin(a);
  return sized({
    ...f,
    x: c[0] + f.x,
    y: c[1] + f.y * co - f.z * si,
    z: c[2] + f.y * si + f.z * co,
    v: f.v * co - f.w * si,
    w: f.v * si + f.w * co,
    co: f.co * co - f.si * si,
    si: f.si * co + f.co * si,
  });
}

/* Числа формы подряд: k, вырез, отражение, s, cx, охват R, X, Y, Z, место x, y, z, затем квадрат длины капсулы
   (0 у эллипсоида) и пять чисел вида */
const STEP = 18;
const row = f => [f.k, +f.cut, +f.mir, f.s, f.cx, f.R, f.X, f.Y, f.Z, f.x, f.y, f.z, f.l, ...(f.l ? [f.u, f.v, f.w, f.ra, f.dr] : [f.a, f.b, f.e, f.co, f.si])];

/* Срастить формы с местами ids в массиве n */
function join(n, ids, px, y, z) {
  let d = 9;
  for (let i = 0; i < ids.length; i++) {
    const o = ids[i],
      k = n[o],
      cut = n[o + 1] === 1,
      s = n[o + 3],
      m = px < 0 && n[o + 2] === 1 ? -px : px,
      far = (cut ? k - d : d + k) / s + n[o + 5];
    if (far <= 0) continue;
    let p = m - n[o + 6],
      q = y - n[o + 7],
      r = z - n[o + 8];
    if (p * p + q * q + r * r > far * far) continue;
    const cx = n[o + 4],
      l = n[o + 12],
      A = n[o + 13],
      B = n[o + 14],
      C = n[o + 15];
    p = cx + (m - cx) / s - n[o + 9];
    q = y - n[o + 10];
    r = z - n[o + 11];
    let e;
    if (l) {
      let t = (p * A + q * B + r * C) / l;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const a = p - A * t,
        b = q - B * t,
        c = r - C * t;
      e = Math.sqrt(a * a + b * b + c * c) - n[o + 16] - n[o + 17] * t;
    } else {
      const co = n[o + 16],
        si = n[o + 17],
        a = p / A,
        b = (q * co + r * si) / B,
        c = (r * co - q * si) / C,
        g = Math.sqrt(a * a + b * b + c * c),
        w = Math.sqrt((a * a) / (A * A) + (b * b) / (B * B) + (c * c) / (C * C));
      e = w < 1e-6 ? -Math.min(A, B, C) : (g * (g - 1)) / w;
    }
    e *= s;
    if (cut) {
      const h = k - Math.abs(d + e);
      if (-e > d) d = -e;
      if (h > 0) d += (h * h) / k / 4;
    } else {
      const h = k - Math.abs(d - e);
      if (e < d) d = e;
      if (h > 0) d -= (h * h) / k / 4;
    }
  }
  return d;
}

/* Срастить формы в одну функцию. local(x, y, z, r) - та же функция для кубика радиуса r, только с ближними формами */
export function field(forms) {
  const list = forms.flat(),
    n = new Float64Array(list.length * STEP);
  list.forEach((f, i) => n.set(row(f), i * STEP));
  return part(n, Int32Array.from(list, (_, i) => i * STEP));
}

/* Функция по части форм */
function part(n, ids) {
  const f = (x, y, z) => join(n, ids, x, y, z);
  /* Складок нет: запас при отборе кубов в sculpt() мал */
  f.loose = 0.004;
  f.local = (x, y, z, r) => {
    const reach = Math.abs(f(x, y, z)) + r * 2.2;
    return part(
      n,
      ids.filter(o => {
        const a = (n[o + 2] === 1 ? Math.abs(x) : x) - n[o + 6],
          b = y - n[o + 7],
          c = z - n[o + 8],
          lim = n[o + 5] + r + (reach + n[o]) / n[o + 3];
        return a * a + b * b + c * c < lim * lim;
      }),
    );
  };
  return f;
}
