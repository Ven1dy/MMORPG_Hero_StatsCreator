/**
 * Плечи лука, тетива, стрела.
 */
import { addGlow } from '../../kit/glow.js';
import { glowing } from '../../kit/materials.js';
import { addMesh, extrude, smoothCurve } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { tube } from '../../kit/tube.js';

/* Тетива и стрела: x - где тетива, h - полувысота лука */
export function addStringAndArrow(g, c, x, h) {
  const s = addMesh(new T.CylinderGeometry(0.007, 0.007, h * 2, 6), glowing(c, 3), g, [x, 0, 0]);
  const a = new T.Group();
  g.add(a);
  a.position.y = 0.13;
  const q = addMesh(new T.CylinderGeometry(0.009, 0.009, x + 0.5, 6), glowing(c, 2.6), a, [
    (x - 0.5) / 2,
    0,
    0.05,
  ]);
  q.rotation.z = Math.PI / 2;
  const t = addMesh(new T.ConeGeometry(0.045, 0.17, 4), glowing(c, 3.2), a, [-0.55, 0, 0.05]);
  t.rotation.z = Math.PI / 2;
  for (const k of [1, -1]) {
    const f = addMesh(
      extrude(
        [
          [0, 0],
          [0.2, 0.07],
          [0.26, 0.07],
          [0.1, 0],
        ],
        0.006,
        0.002,
        1,
      ),
      glowing(c, 1.5),
      a,
      [x - 0.26, k * 0.012, 0.05],
    );
    f.scale.y = k;
  }
  addGlow(c, [1.3, 0.3], 0.35, [0, 0.13, 0.06], g);
  return s;
}

/* Плечи лука: верхнее и нижнее по одним точкам */
export const addLimbs = (g, pts, r, m, flat = 1, n = 40) =>
  [1, -1].map(s =>
    addMesh(tube(smoothCurve(pts.map(p => [p[0], p[1] * s, p[2] || 0])), r, n, 10, flat), m, g),
  );
