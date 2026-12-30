/**
 * Трубка с переменным радиусом.
 */
import { TAU } from './math.js';
import { T } from './three.js';

/* Трубка вдоль линии c: r(t) - радиус, n и seg - дробность, flat - сплющивание */
export function tube(c, r, n = 36, seg = 10, flat = 1) {
  const F = c.computeFrenetFrames(n, false),
    p = [],
    uv = [],
    ix = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      o = c.getPointAt(t),
      q = r(t);
    for (let j = 0; j <= seg; j++) {
      const a = (j / seg) * TAU,
        x = Math.cos(a) * q,
        y = Math.sin(a) * q;
      const v = o.clone().addScaledVector(F.normals[i], x).addScaledVector(F.binormals[i], y);
      v.z = o.z + (v.z - o.z) * flat;
      p.push(v.x, v.y, v.z);
      uv.push(j / seg, t * 4);
      if (i < n && j < seg) {
        const k = i * (seg + 1) + j;
        ix.push(k, k + 1, k + seg + 1, k + 1, k + seg + 2, k + seg + 1);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
