/**
 * Меч «Палач королей». g - куда строить, c - цвет.
 */
import { bladeGeometry } from '../../kit/blade.js';
import { glowing, metal, steelMetal } from '../../kit/materials.js';
import { addMesh, extrude, mirror } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { addHilt, addRunes } from './hilt.js';

export const kingsExecutioner = (g, c) => {
  const L = 1.95;
  addMesh(
    bladeGeometry(
      t => {
        const l = -0.11 - (t > 0.86 ? 0.0 : 0.0),
          r = 0.18 + 0.2 * Math.sin(t * 1.9) ** 1.2 + (t > 0.93 ? -0.03 : 0);
        return [l, r, 0.27 + t * L, 0.27 + t * (L + 0.28), 0.055];
      },
      36,
      0.72,
    ),
    steelMetal('#8d959a', 0.3),
    g,
  );
  const G = addHilt(g, c, { metal: metal('#6a5436', 1, 0.35), grip: '#1c1210' });
  for (const s of [1, -1]) {
    addRunes(g, c, 0.06, 1.2, 0.15, 1.35, 0.058);
    addMesh(new T.TorusGeometry(0.075, 0.018, 8, 24), G, g, [0.17, 1.98, s * 0.05]);
  }
  for (let i = 0; i < 5; i++) {
    const k = addMesh(new T.ConeGeometry(0.045, 0.17, 4), metal('#8d959a', 1, 0.3), g, [
      -0.15,
      0.62 + i * 0.3,
      0,
    ]);
    k.rotation.z = Math.PI / 2;
  }
  addMesh(
    extrude(
      mirror([
        [0, 0.36],
        [0.34, 0.36],
        [0.4, 0.28],
        [0.34, 0.18],
        [0, 0.18],
      ]),
      0.13,
      0.03,
    ),
    G,
    g,
  );
  for (const s of [1, -1]) addMesh(new T.SphereGeometry(0.075, 12, 10), G, g, [s * 0.38, 0.27, 0]);
  const sk = addMesh(new T.SphereGeometry(0.09, 16, 12), metal('#d9cfb8', 0.1, 0.5), g, [0, 0.27, 0.1]);
  sk.scale.set(1, 1.15, 0.8);
  for (const s of [1, -1])
    addMesh(new T.SphereGeometry(0.024, 8, 6), glowing(c, 3), g, [s * 0.034, 0.28, 0.165]);
  addMesh(new T.TorusGeometry(0.08, 0.028, 8, 20), G, g, [0, -0.36, 0]);
};
