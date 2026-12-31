/**
 * Копыта: цельное у коня, раздвоенное у оленя.
 */
import { T } from '../kit/three.js';
import { matrixAt } from './mount-bag.js';

/* Стакан копыта: носок вытянут вперед, пятка ниже, подошва плоская */
function cup(w = 1, half = 0) {
  const n = 12,
    rows = [[0.15, 0.03, 0, 0], [0.155, 0.7, 0, 0.7], [0.15, 0.8, 0, 1], [0.03, 1.12, 0.028, 1], [0, 1.1, 0.032, 1], [0, 0.02, 0.02, 1]],
    p = [],
    ix = [];
  rows.forEach(([y, r, dz], i) => {
    for (let j = 0; j <= n; j++) {
      const a = (j / n) * Math.PI * 2,
        s = Math.sin(a),
        c = Math.cos(a),
        front = c > 0 ? 1.12 : 0.86;
      let x = s * 0.088 * r;
      if (half) x = half * (0.012 + Math.max(0, x * half) * 0.95 + Math.min(0, x * half) * 0.06);
      p.push(x * w, y * (y > 0.1 && c < 0 ? 1 + c * 0.3 : 1) * w, (c * 0.092 * r * front + dz + (half ? c * 0.02 : 0)) * w);
      if (i < rows.length - 1 && j < n) {
        const v = i * (n + 1) + j;
        ix.push(v, v + n + 1, v + 1, v + 1, v + n + 1, v + n + 2);
      }
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}

/* p - низ копыта, a - наклон (0 стоит на земле), w - размер */
export function hoof(bag, q, p, a = 0, w = 1, split = false) {
  const m = matrixAt(p, [a, 0, 0]);
  if (split) for (const s of [1, -1]) bag.form(cup(w, s), q, m);
  else bag.form(cup(w), q, m);
}
