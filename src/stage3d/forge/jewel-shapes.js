/**
 * Формы ювелира: профиль вдоль линии, багет по контуру, чаша, звено цепи, бусины, штрих.
 */
import { TAU } from '../kit/math.js';
import { T } from '../kit/three.js';

/* Поверхность по рядам точек. Профиль в ряду замкнут, порядок: от внутреннего края через верх к внешнему */
export function loft(rows, closed) {
  const p = [],
    n = rows.length,
    m = rows[0].length,
    tri = (a, b, c) => {
      const [x1, y1, z1, x2, y2, z2] = [b[0] - a[0], b[1] - a[1], b[2] - a[2], c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      if (Math.hypot(y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2) > 1e-9) p.push(...a, ...b, ...c);
    };
  for (let i = 0; i < (closed ? n : n - 1); i++)
    for (let j = 0; j < m; j++) {
      const a = rows[i],
        b = rows[(i + 1) % n],
        q = (j + 1) % m;
      tri(a[j], a[q], b[q]);
      tri(a[j], b[q], b[j]);
    }
  if (!closed)
    for (let j = 1; j < m - 1; j++) {
      tri(rows[0][0], rows[0][j + 1], rows[0][j]);
      tri(rows[n - 1][0], rows[n - 1][j], rows[n - 1][j + 1]);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  return g;
}

/* Профили: ребро, лист с прожилкой, круглый, витой канат */
export const ridge = (w, h, back = 0.4) => [[-w, 0], [0, h], [w, 0], [0, -h * back]];
export const vein = (w, h) => [[-w, 0], [-w * 0.6, h], [0, h * 0.35], [w * 0.6, h], [w, 0], [0, -h * 0.6]];
export const round = (w, h = w, m = 8) => Array.from({ length: m }, (_, i) => [-Math.cos((i / m) * TAU) * w, Math.sin((i / m) * TAU) * h]);
export const rope = (r, turns, lobes = 3, m = 12) => t => {
  return Array.from({ length: m }, (_, i) => {
    const a = (i / m) * TAU,
      q = r * (0.8 + 0.26 * Math.abs(Math.cos((a * lobes) / 2 + t * turns * Math.PI)));
    return [-Math.cos(a) * q, Math.sin(a) * q];
  });
};
/* Толщина: острые концы, острый только дальний конец */
export const both = (t, e = 0.7) => Math.max(1e-3, Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** e);
export const thorn = (t, e = 0.8) => Math.max(1e-3, (1 - t) ** e);

const Z = new T.Vector3(0, 0, 1);
/* Профиль section(t) вдоль линии. up(t, точка) - куда смотрит верх профиля */
export function sweep(pts, section, { n = 20, up, closed = false } = {}) {
  const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2] || 0)), closed, 'centripetal'),
    rows = [];
  for (let i = 0; i < (closed ? n : n + 1); i++) {
    const o = c.getPointAt(i / n),
      t = c.getTangentAt(i / n),
      s = t.clone().cross(up ? up(i / n, o) : Z).normalize(),
      u = s.clone().cross(t);
    rows.push((typeof section === 'function' ? section(i / n) : section).map(([a, b]) => [o.x + s.x * a + u.x * b, o.y + s.y * a + u.y * b, o.z + s.z * a + u.z * b]));
  }
  return loft(rows, closed);
}

/* Багет по замкнутому контуру: профиль [наружу, вперед], углы на ус */
export function frame(line, section) {
  const n = line.length,
    dir = (a, b) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
    };
  return loft(
    line.map((p, i) => {
      const a = dir(line[(i + n - 1) % n], p),
        b = dir(p, line[(i + 1) % n]),
        d = Math.max(0.3, 1 + a[0] * b[0] + a[1] * b[1]),
        [x, y] = [(a[0] + b[0]) / d, (a[1] + b[1]) / d];
      return (typeof section === 'function' ? section(i / n) : section).map(([u, z]) => [p[0] + x * u, p[1] + y * u, z]);
    }),
    true,
  );
}

/* Тело по контуру: профиль [доля от центра, вперед] от лица к спинке */
export const pan = (line, profile) => loft(line.map(([x, y]) => profile.map(([r, z]) => [x * r, y * r, z])), true);

/* Контуры против часовой стрелки */
export const oval = (rx, ry = rx, n = 48, from = 0) => Array.from({ length: n }, (_, i) => [Math.cos(from + (i / n) * TAU) * rx, Math.sin(from + (i / n) * TAU) * ry]);
/* Миндаль: овал с острыми концами сверху и снизу */
export const almond = (rx, ry, n = 48, sharp = 0.35) => oval(1, 1, n).map(([x, y]) => [x * rx * (1 - sharp * Math.abs(y) ** 3), y * ry * (1 + sharp * 0.25 * Math.abs(y) ** 8)]);
/* Правая половина сверху вниз -> весь контур */
export const paired = a => [...a.map(p => [-p[0], p[1]]), ...a.slice().reverse().filter(p => Math.abs(p[0]) > 1e-4)];
export const grow = (line, k) => line.map(([x, y]) => [x * k, y * k]);
export const spin = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

/* Звено цепи вдоль оси y */
export const link = (len, wid, wire) => sweep(oval(1, 1, 10).map(([x, y]) => [Math.sign(x) * Math.abs(x) ** 0.7 * wid, y * len, 0]), round(wire, wire, 6), { n: 14, closed: true });

/* Цепь из звеньев вдоль линии: каждое второе звено повернуто */
export function chain(add, m, pts, count, len, wire, closed = false) {
  const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2] || 0)), closed);
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count,
      turn = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), c.getTangentAt(t));
    turn.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), i % 2 ? 1.15 : -0.4));
    add(m, link(len, len * 0.6, wire), new T.Matrix4().compose(c.getPointAt(t), turn, new T.Vector3(1, 1, 1)), 0, 1, 70);
  }
}

/* Бусины по контуру, каждая step-я точка */
export function beads(add, m, line, r, z, step = 1) {
  line.forEach(([x, y], i) => i % step || add(m, new T.SphereGeometry(r, 8, 6), [x, y, z], [0, 0, 0], 1, 80));
}
export const ball = (r, n = 14) => new T.SphereGeometry(r, n, Math.ceil(n * 0.7));

/* Плита по рядам точек от основания к лицу, лицо закрыто */
export const facet = rows => loft(rows, false);

/* Прямой граненый штрих руны из точки a в точку b */
export const stroke = (a, b, w, h) => sweep([a, b], t => ridge(w * Math.min(1, 0.25 + 6 * Math.min(t, 1 - t)), h), { n: 8 });
