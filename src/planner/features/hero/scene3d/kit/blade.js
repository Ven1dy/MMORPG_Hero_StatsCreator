/**
 * Форма клинка.
 */
import { T } from '../../../../../stage3d/kit/three.js';

/* Плоские грани из списка треугольников */
export const triangles = f => {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(f.flat(2), 3));
  const uv = [];
  f.flat().forEach(q => uv.push(q[0] * 0.6, q[1] * 0.22));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
};

/* Сечение клинка: лезвия, грани и дол */
export const BLADE_SECTION = [
  [-1, 0],
  [-0.82, 0.34],
  [-0.34, 1],
  [-0.2, 0.42],
  [0.2, 0.42],
  [0.34, 1],
  [0.82, 0.34],
  [1, 0],
  [0.82, -0.34],
  [0.34, -1],
  [0.2, -0.42],
  [-0.2, -0.42],
  [-0.34, -1],
  [-0.82, -0.34],
];

/* Клинок. w - ширина, t - толщина, rows - сечения [y, ширина, толщина, зазубренность] */
export function blade(w, t, rows) {
  const f = [],
    P = rows.map(([y, a, b, j]) =>
      BLADE_SECTION.map(([x, z], i) => [
        x * w * a,
        y + (j ? Math.sin(i * j * 2.3 + j) * 0.16 : 0),
        z * t * b,
      ]),
    ),
    n = BLADE_SECTION.length;
  for (let r = 0; r < P.length - 1; r++)
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n,
        a = P[r][i],
        b = P[r][k],
        c = P[r + 1][k],
        d = P[r + 1][i];
      f.push([a, c, b], [a, d, c]);
    }
  for (const [q, s] of [
    [P[0], 1],
    [P[P.length - 1], -1],
  ]) {
    const m = [0, q.reduce((v, p) => v + p[1], 0) / n, 0];
    for (let i = 0; i < n; i++) f.push(s > 0 ? [m, q[i], q[(i + 1) % n]] : [m, q[(i + 1) % n], q[i]]);
  }
  return triangles(f);
}
