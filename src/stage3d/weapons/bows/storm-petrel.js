/**
 * Лук «Буревестник». g - куда строить, c - цвет.
 */
import { glowing, metal } from '../../kit/materials.js';
import { vec3 } from '../../kit/math.js';
import { addGem, addMesh, extrude } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { addLimbs, addStringAndArrow } from './parts.js';

export const stormPetrel = (g, c) => {
  const m = metal('#33435a', 1, 0.22, { envMapIntensity: 1.6 }),
    P = [
      [0, 0],
      [-0.08, 0.3],
      [0.02, 0.72],
      [0.32, 1.08],
      [0.52, 1.42],
      [0.36, 1.78],
    ];
  addLimbs(g, P, t => 0.085 * (1 - t * 0.65), m, 0.7);
  for (const s of [1, -1]) {
    addMesh(
      extrude(
        [
          [-0.12, s * 0.28],
          [0.02, s * 0.24],
          [0.12, s * 0.62],
          [0.42, s * 1.02],
          [0.34, s * 1.14],
          [0.0, s * 0.8],
        ],
        0.07,
        0.025,
      ),
      metal('#8193ad', 1, 0.2),
      g,
    );
    const q = P.slice(1, 5).map((p, i) => vec3(p[0] + (i % 2 ? 0.05 : -0.05), p[1] * s, 0.075));
    for (let i = 0; i < q.length - 1; i++) {
      const a = q[i],
        b = q[i + 1],
        mm = a
          .clone()
          .lerp(b, 0.55)
          .add(vec3(0.07, 0, 0));
      addMesh(new T.TubeGeometry(new T.LineCurve3(a, mm), 1, 0.013, 5), glowing(c, 3), g);
      addMesh(new T.TubeGeometry(new T.LineCurve3(mm, b), 1, 0.011, 5), glowing(c, 3), g);
    }
    const k = addMesh(new T.ConeGeometry(0.05, 0.3, 4), m, g, [0.3, s * 1.88, 0]);
    k.rotation.z = s > 0 ? 0.5 : Math.PI - 0.5;
  }
  addGem(g, c, 0.08, [-0.02, 0.25, 0.08]);
  addStringAndArrow(g, c, 0.37, 1.76);
};
