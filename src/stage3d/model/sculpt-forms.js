/**
 * Формы для лепки: капсулы, эллипсоиды и веретено, которые плавно срастаются в одно тело.
 * Из списка форм blend() делает функцию расстояния, а sculpt() из нее - сетку.
 */

/* Капсула от a до b, радиус меняется от ra к rb. k - ширина плавного стыка с соседями */
export const bone = (a, b, ra, rb, k = 0.05) => {
  const [x, y, z] = a,
    u = b[0] - x,
    v = b[1] - y,
    w = b[2] - z,
    l = u * u + v * v + w * w || 1e-9;
  return {
    k,
    d(px, py, pz) {
      const e = px - x,
        f = py - y,
        g = pz - z,
        t = Math.max(0, Math.min(1, (e * u + f * v + g * w) / l));
      return Math.sqrt((e - u * t) ** 2 + (f - v * t) ** 2 + (g - w * t) ** 2) - ra - (rb - ra) * t;
    },
  };
};

/* Ломаная из капсул: точки [x, y, z, радиус] */
export const chain = (points, k) =>
  points.slice(1).map((p, i) => bone(points[i], p, points[i][3], p[3], k));

/* Эллипсоид: центр, полуоси, поворот вокруг оси z в радианах */
export const blob = (c, r, k = 0.05, turn = 0) => {
  const [x, y, z] = c,
    [a, b, e] = r,
    co = Math.cos(turn),
    si = Math.sin(turn);
  return {
    k,
    d(px, py, pz) {
      const u = px - x,
        v = py - y,
        X = (u * co + v * si) / a,
        Y = (v * co - u * si) / b,
        Z = (pz - z) / e,
        m = Math.sqrt(X * X + Y * Y + Z * Z),
        n = Math.sqrt((X / a) ** 2 + (Y / b) ** 2 + (Z / e) ** 2);
      return n < 1e-6 ? -Math.min(a, b, e) : (m * (m - 1)) / n;
    },
  };
};

/* Веретено по строкам [y, полуширина, полуглубина, сдвиг по z]: торс, шлем, юбка */
export const loft = (rows, k = 0.05) => {
  const lo = rows[0][0],
    hi = rows[rows.length - 1][0];
  return {
    k,
    d(px, py, pz) {
      const y = Math.max(lo, Math.min(hi, py));
      let i = 1;
      while (i < rows.length - 1 && rows[i][0] < y) i++;
      const p = rows[i - 1],
        q = rows[i],
        s = (y - p[0]) / (q[0] - p[0]),
        t = s * s * (3 - 2 * s),
        a = p[1] + (q[1] - p[1]) * t,
        b = p[2] + (q[2] - p[2]) * t,
        z = pz - (p[3] || 0) - ((q[3] || 0) - (p[3] || 0)) * t,
        m = Math.sqrt((px / a) ** 2 + (z / b) ** 2),
        n = Math.sqrt((px / (a * a)) ** 2 + (z / (b * b)) ** 2),
        side = n < 1e-6 ? -Math.min(a, b) : (m * (m - 1)) / n,
        cap = Math.abs(py - (lo + hi) / 2) - (hi - lo) / 2;
      return cap > 0 && side > 0 ? Math.sqrt(cap * cap + side * side) : Math.max(cap, side);
    },
  };
};

/* Вырезать форму из всего, что стоит в списке до нее */
export const carve = f => ({ ...f, cut: true });

const join = (list, x, y, z) => {
  let d = 9;
  for (let i = 0; i < list.length; i++) {
    const f = list[i],
      k = f.k,
      e = f.cut ? -f.d(x, y, z) : f.d(x, y, z),
      g = d - e,
      h = k - (g < 0 ? -g : g);
    d = !f.cut === g > 0 ? e : d;
    if (h > 0) d += ((f.cut ? h : -h) * h) / k / 4;
  }
  return d;
};

/* Срастить формы. fold(x, y, z) - добавка к расстоянию: складки, чешуя, швы (до 0,02) */
export const blend = (forms, fold) => build(forms.flat(), fold);

function build(list, fold) {
  /* Складки считаются только у самой поверхности */
  const f = fold
    ? (x, y, z) => {
        const d = join(list, x, y, z);
        return d < 0.05 && d > -0.05 ? d + fold(x, y, z) : d;
      }
    : (x, y, z) => join(list, x, y, z);
  /* Для кубика радиусом r вокруг точки хватает ближних форм: лепка идет в несколько раз быстрее */
  f.local = (x, y, z, r) => {
    const d = list.map(q => q.d(x, y, z));
    let m = 9;
    list.forEach((q, i) => q.cut || (m = Math.min(m, d[i])));
    return build(
      list.filter((q, i) => (q.cut ? d[i] < r * 1.5 + q.k : d[i] < m + r * 2 + q.k * 1.5)),
      fold,
    );
  };
  return f;
}
