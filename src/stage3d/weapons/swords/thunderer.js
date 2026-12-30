/**
 * Меч «Громовержец». g - куда строить, c - цвет.
 */
import { bladeGeometry } from '../../kit/blade.js';
import { glowing, metal, steelMetal } from '../../kit/materials.js';
import { vec3 } from '../../kit/math.js';
import { addGem, addMesh, extrude } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { addHilt } from './hilt.js';

export const thunderer = (g, c) => {
  const L = 2.3,
    z = t => {
      const f = (t * 4.2) % 1;
      return (f < 0.5 ? f : 1 - f) * 0.2 - 0.05;
    },
    w = t => {
      const f = (t * 8.4) % 1;
      return (0.12 + 0.07 * (1 - f)) * (1 - t ** 6);
    };
  addMesh(
    bladeGeometry(t => {
      const o = z(t) * (1 - t);
      return [
        o - w(t) - 1e-3,
        o + w((t + 0.06) % 1) * (1 - t ** 6) + 1e-3,
        0.27 + t * L,
        0.27 + t * L,
        0.046 * (1 - t * 0.5),
      ];
    }, 100),
    steelMetal('#7f93ad', 0.18),
    g,
  );
  const G = addHilt(g, c, { metal: metal('#5a6b86', 1, 0.22), grip: '#131c30' });
  for (const zz of [0.036, -0.036]) {
    const pts = [];
    for (let i = 0; i <= 15; i++)
      pts.push(
        vec3((i % 2 ? 0.055 : -0.045) * (1 - i / 18) + z(i / 16) * (1 - i / 16), 0.32 + i * 0.135, zz),
      );
    for (let i = 0; i < 15; i++)
      addMesh(
        new T.TubeGeometry(new T.LineCurve3(pts[i], pts[i + 1]), 1, 0.012 * (1 - i / 22), 5),
        glowing(c, 3),
        g,
      );
  }
  for (const s of [1, -1])
    addMesh(
      extrude(
        [
          [0, 0.32],
          [s * 0.2, 0.3],
          [s * 0.34, 0.48],
          [s * 0.4, 0.3],
          [s * 0.66, 0.42],
          [s * 0.46, 0.16],
          [s * 0.24, 0.18],
          [0, 0.14],
        ],
        0.07,
        0.025,
      ),
      G,
      g,
    );
  addGem(g, c, 0.1, [0, 0.24, 0.07]);
  const a = addMesh(
    extrude(
      [
        [0, -0.2],
        [0.09, -0.3],
        [0, -0.52],
        [-0.09, -0.3],
      ],
      0.05,
      0.02,
    ),
    G,
    g,
  );
};
