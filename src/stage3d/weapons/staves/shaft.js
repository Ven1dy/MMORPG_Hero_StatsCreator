/**
 * Древко посоха и покачивания.
 */
import { vec3 } from '../../kit/math.js';
import { addMesh, smoothCurve } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { tube } from '../../kit/tube.js';

/* Древко посоха с кольцами. twist - витое */
export function addShaft(g, m, G, twist) {
  const c2 = twist
    ? smoothCurve([
        [0, -1.84],
        [0.03, -1.2],
        [-0.03, -0.5],
        [0.02, 0.2],
        [-0.02, 0.8],
        [0, 1.45],
      ])
    : smoothCurve([
        [0, -1.84],
        [0, -0.5],
        [0, 0.5],
        [0, 1.45],
      ]);
  addMesh(
    tube(c2, t => 0.045 + 0.012 * Math.sin(t * Math.PI), 60, 12),
    m,
    g,
  );
  for (const y of [-1.72, -0.34, 0.34, 1.3])
    addMesh(new T.TorusGeometry(0.062, 0.02, 8, 24), G, g, [0, y, 0]).rotation.x = Math.PI / 2;
  addMesh(new T.ConeGeometry(0.05, 0.16, 8), G, g, [0, -1.86, 0]).rotation.x = Math.PI;
  const h = [];
  for (let i = 0; i <= 60; i++)
    h.push(vec3(Math.cos(i * 0.5) * 0.058, -0.32 + i * 0.0105, Math.sin(i * 0.5) * 0.058));
  addMesh(new T.TubeGeometry(new T.CatmullRomCurve3(h), 110, 0.009, 5), G, g);
}

/* Добавить предмету покачивание: f(время) */
export const onTick = (g, f) => {
  (g.userData.tick ??= []).push(f);
};
