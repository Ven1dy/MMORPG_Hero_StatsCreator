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

function join(list, px, y, z) {
  let d = 9;
  for (let i = 0; i < list.length; i++) {
    const f = list[i],
      k = f.k,
      m = f.mir && px < 0 ? -px : px,
      far = (f.cut ? k - d : d + k) / f.s + f.R;
    if (far <= 0) continue;
    let p = m - f.X,
      q = y - f.Y,
      r = z - f.Z;
    if (p * p + q * q + r * r > far * far) continue;
    p = f.cx + (m - f.cx) / f.s - f.x;
    q = y - f.y;
    r = z - f.z;
    let e;
    if (f.l) {
      let t = (p * f.u + q * f.v + r * f.w) / f.l;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const a = p - f.u * t,
        b = q - f.v * t,
        c = r - f.w * t;
      e = Math.sqrt(a * a + b * b + c * c) - f.ra - f.dr * t;
    } else {
      const a = p / f.a,
        b = (q * f.co + r * f.si) / f.b,
        c = (r * f.co - q * f.si) / f.e,
        g = Math.sqrt(a * a + b * b + c * c),
        n = Math.sqrt((a * a) / (f.a * f.a) + (b * b) / (f.b * f.b) + (c * c) / (f.e * f.e));
      e = n < 1e-6 ? -Math.min(f.a, f.b, f.e) : (g * (g - 1)) / n;
    }
    e *= f.s;
    if (f.cut) {
      const h = k - Math.abs(d + e);
      d = Math.max(d, -e);
      if (h > 0) d += (h * h) / k / 4;
    } else {
      const h = k - Math.abs(d - e);
      d = Math.min(d, e);
      if (h > 0) d -= (h * h) / k / 4;
    }
  }
  return d;
}

/* Срастить формы в одну функцию. local(x, y, z, r) - та же функция для кубика радиуса r, только с ближними формами */
export function field(forms) {
  const list = forms.flat(),
    f = (x, y, z) => join(list, x, y, z);
  f.local = (x, y, z, r) => {
    const reach = Math.abs(f(x, y, z)) + r * 2.2;
    return field(
      list.filter(q => {
        const m = q.mir ? Math.abs(x) : x;
        return Math.hypot(m - q.X, y - q.Y, z - q.Z) < q.R + r + (reach + q.k) / q.s;
      }),
    );
  };
  return f;
}
