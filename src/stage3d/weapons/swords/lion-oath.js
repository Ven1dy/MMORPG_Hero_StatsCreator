/**
 * Меч «Клятва Льва». g - куда строить, c - цвет.
 */
import { bladeGeometry } from '../../kit/blade.js';
import { steelMetal } from '../../kit/materials.js';
import { TAU } from '../../kit/math.js';
import { addGem, addMesh, extrude, mirror } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { addHilt, addRunes } from './hilt.js';

export const lionOath = (g, c) => {
  const L = 2.25;
  addMesh(
    bladeGeometry(t => {
      const w = t < 0.05 ? 0.2 : t < 0.8 ? 0.175 - 0.02 * t : 0.159 * (1 - (t - 0.8) / 0.2) ** 0.8;
      return [-w - 1e-3, w + 1e-3, 0.27 + t * L, 0.27 + t * L, 0.05 * (1 - t * 0.6)];
    }, 40),
    steelMetal('#b9ac8e', 0.26),
    g,
  );
  addRunes(g, c, 0, 1.25, 0.13, 1.7, 0.036);
  const G = addHilt(g, c);
  addMesh(
    extrude(
      mirror([
        [0, 0.36],
        [0.12, 0.34],
        [0.3, 0.4],
        [0.52, 0.52],
        [0.62, 0.45],
        [0.55, 0.32],
        [0.62, 0.22],
        [0.44, 0.22],
        [0.28, 0.16],
        [0.12, 0.18],
        [0, 0.12],
      ]),
      0.1,
      0.035,
    ),
    G,
    g,
  );
  for (const s of [1, -1]) {
    const m = addMesh(new T.SphereGeometry(0.13, 18, 14), G, g, [0, 0.27, s * 0.07]);
    m.scale.set(1, 1.1, 0.55);
    for (let i = 0; i < 9; i++) {
      const a = (i * TAU) / 9,
        k = addMesh(new T.ConeGeometry(0.035, 0.15, 5), G, g, [
          Math.cos(a) * 0.15,
          0.27 + Math.sin(a) * 0.15,
          s * 0.05,
        ]);
      k.rotation.z = a - Math.PI / 2;
    }
    addGem(g, c, 0.06, [0, 0.27, s * 0.15]);
  }
  addMesh(new T.SphereGeometry(0.085, 18, 14), G, g, [0, -0.33, 0]);
  addGem(g, c, 0.06, [0, -0.33, 0.06]);
};
