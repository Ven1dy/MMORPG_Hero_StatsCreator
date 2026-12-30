/**
 * Лук «Взор сокола». g - куда строить, c - цвет.
 */
import { featherGeometry } from '../../kit/feather.js';
import { glowing, goldMetal, metal } from '../../kit/materials.js';
import { color } from '../../kit/math.js';
import { addMesh, smoothCurve } from '../../kit/shapes.js';
import { barb } from '../../kit/textures.js';
import { T } from '../../kit/three.js';
import { addLimbs, addStringAndArrow } from './parts.js';

export const falconGaze = (g, c) => {
  const G = goldMetal(),
    P = [
      [0, 0],
      [-0.05, 0.35],
      [0.05, 0.8],
      [0.28, 1.2],
      [0.55, 1.45],
    ];
  addLimbs(g, P, t => 0.07 * (1 - t * 0.6), G);
  const f = featherGeometry(0.11, 1);
  for (const s of [1, -1]) {
    const c2 = smoothCurve(P.map(p => [p[0], p[1] * s]));
    for (let k = 0; k < 2; k++)
      for (let i = 0; i < 9; i++) {
        const t = 0.2 + i * 0.09,
          v = c2.getPointAt(t),
          m = addMesh(
            f,
            metal(k ? color(c).lerp(color('#fff'), 0.3) : '#8a6430', 0.85, 0.3, {
              side: T.DoubleSide,
              map: barb,
              emissive: k ? c : '#000',
              emissiveIntensity: 0.25,
            }),
            g,
            [v.x, v.y, k ? 0.035 : -0.02],
          );
        m.scale.set(1, (k ? 0.3 : 0.55) * (1 - i * 0.045), 1);
        m.rotation.z = s > 0 ? 0.95 - i * 0.13 : Math.PI - (0.95 - i * 0.13);
      }
  }
  const h = addMesh(new T.SphereGeometry(0.12, 18, 14), G, g, [-0.09, 0.26, 0]);
  h.scale.set(1.1, 1, 0.8);
  const b = addMesh(new T.ConeGeometry(0.05, 0.17, 8), G, g, [-0.24, 0.24, 0]);
  b.rotation.z = Math.PI / 2 + 0.5;
  for (const s of [1, -1])
    addMesh(new T.SphereGeometry(0.02, 8, 6), glowing(c, 4), g, [-0.13, 0.29, s * 0.085]);
  addStringAndArrow(g, c, 0.55, 1.45);
};
