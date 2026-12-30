/**
 * Форма клинка.
 */
import { lerp } from '../../core/math.js';
import { T } from './three.js';

/* Клинок: rows(t) -> [xl, xr, yl, yr, толщина]; грани плоские, лезвие заточено */
export function bladeGeometry(rows, n = 48, fl = 0.5) {
  const f = [],
    P = [];
  for (let i = 0; i <= n; i++) {
    const [l, r, yl, yr, h] = rows(i / n),
      m = (l + r) / 2,
      x = k => m + (k < 0 ? l - m : r - m) * Math.abs(k),
      y = k => lerp(yl, yr, (k + 1) / 2);
    P.push([
      [l, yl, 0],
      [x(-fl), y(-fl), h],
      [x(-fl * 0.42), y(-fl * 0.42), h * 0.62],
      [x(fl * 0.42), y(fl * 0.42), h * 0.62],
      [x(fl), y(fl), h],
      [r, yr, 0],
      [x(fl), y(fl), -h],
      [x(fl * 0.42), y(fl * 0.42), -h * 0.62],
      [x(-fl * 0.42), y(-fl * 0.42), -h * 0.62],
      [x(-fl), y(-fl), -h],
    ]);
  }
  const k = P[0].length;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < k; j++) {
      const q = (j + 1) % k,
        a = P[i][j],
        b = P[i][q],
        c = P[i + 1][q],
        d = P[i + 1][j];
      f.push(a, c, b, a, d, c);
    }
  for (const [q, s] of [
    [P[0], 1],
    [P[n], 0],
  ])
    for (let j = 1; j < k - 1; j++) s ? f.push(q[0], q[j], q[j + 1]) : f.push(q[0], q[j + 1], q[j]);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(f.flat(), 3));
  g.setAttribute(
    'uv',
    new T.Float32BufferAttribute(
      f.flatMap(v => [v[0] * 2, v[1] * 0.6]),
      2,
    ),
  );
  g.computeVertexNormals();
  return g;
}
