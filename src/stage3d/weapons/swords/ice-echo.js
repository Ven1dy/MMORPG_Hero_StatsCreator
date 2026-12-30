/**
 * Меч «Ледяное эхо». g - куда строить, c - цвет.
 */
import { bladeGeometry } from '../../kit/blade.js';
import { crystal, glowing, steelMetal } from '../../kit/materials.js';
import { addGem, addMesh } from '../../kit/shapes.js';
import { shardGeometry } from '../../kit/shard.js';
import { addHilt } from './hilt.js';

export const iceEcho = (g, c) => {
  const m = crystal(c, 0.35, { roughness: 0.05 }),
    L = 2.3;
  addMesh(
    bladeGeometry(
      t => {
        const w = t < 0.62 ? 0.13 + 0.05 * t : 0.161 * (1 - (t - 0.62) / 0.38);
        return [
          -w - 1e-3,
          w * 0.86 + 1e-3,
          0.24 + t * L,
          0.24 + t * L + (t > 0.3 && t < 0.9 ? 0.05 : 0),
          0.075 * (1 - t * 0.55),
        ];
      },
      8,
      0.45,
    ),
    m,
    g,
  );
  const inn = addMesh(shardGeometry(0.045, 2), glowing(c, 1.6), g, [0, 0.3, 0]);
  inn.scale.z = 0.6;
  for (const [x, y, a, h] of [
    [0.1, 0.45, -0.5, 0.75],
    [-0.1, 0.5, 0.45, 0.85],
    [0.13, 0.9, -0.32, 0.6],
    [-0.12, 1.1, 0.3, 0.55],
    [0.09, 1.35, -0.25, 0.4],
  ]) {
    const s = addMesh(shardGeometry(0.06, h), m, g, [x, y, 0]);
    s.rotation.z = a;
  }
  addHilt(g, c, { metal: steelMetal('#a9c6d6'), grip: '#16303e' });
  for (const s of [1, -1])
    for (const [a, h] of [
      [1.25, 0.55],
      [1.75, 0.42],
      [0.85, 0.36],
    ]) {
      const k = addMesh(shardGeometry(0.055, h), m, g, [s * 0.04, 0.24, 0]);
      k.rotation.z = -s * a;
    }
  addGem(g, c, 0.1, [0, -0.34, 0]);
  addGem(g, c, 0.09, [0, 0.26, 0.07]);
};
