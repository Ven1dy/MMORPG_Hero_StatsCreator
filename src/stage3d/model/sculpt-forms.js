/**
 * Формы для лепки: капсулы, эллипсоиды и веретено, которые плавно срастаются в одно тело.
 * Из списка форм blend() делает функцию расстояния, а sculpt() из нее - сетку.
 */
import { BLOB, BONE, build, capsule } from './sculpt-join.js';

/* Капсула от a до b, радиус меняется от ra к rb. k - ширина плавного стыка с соседями */
export const bone = (a, b, ra, rb, k = 0.05) => ({ k, kind: BONE, n: capsule(a, b, ra, rb) });

/* Ломаная из капсул: точки [x, y, z, радиус] */
export const chain = (points, k) =>
  points.slice(1).map((p, i) => bone(points[i], p, points[i][3], p[3], k));

/* Эллипсоид: центр, полуоси, поворот вокруг оси z в радианах */
export const blob = (c, r, k = 0.05, turn = 0) => ({ k, kind: BLOB, n: [...c, ...r, Math.cos(turn), Math.sin(turn)] });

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

/* Срастить формы. fold(x, y, z) - добавка к расстоянию: складки, чешуя, швы (до 0,02) */
export const blend = (forms, fold) => build(forms.flat(), fold);

/* Изменить готовое расстояние d: g(d, x, y, z). Срез плоскостью, складки поверх всей формы */
export function reshape(f, g) {
  const h = (x, y, z) => g(f(x, y, z), x, y, z);
  h.local = (...at) => reshape(f.local(...at), g);
  return h;
}
