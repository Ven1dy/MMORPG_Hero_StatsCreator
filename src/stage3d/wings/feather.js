/**
 * Перьевые крылья: ночные, светлые, огненные.
 */
import { goldMetal, metal } from '../kit/materials.js';
import { random } from '../kit/math.js';
import { addMotes } from '../kit/motes.js';
import { addGem, addMesh } from '../kit/shapes.js';
import { T } from '../kit/three.js';
import { tube } from '../kit/tube.js';
import { wingArm } from './arm.js';
import { FEATHERS, featherColor, featherMaterial, featherRow } from './feather-parts.js';

/* Перьевые крылья: 0 ночные, 2 светлые, 4 огненные */
export function featherWing(shared, k, q) {
  const g = new T.Group(),
    arm = wingArm(),
    E = 0.3 + q * 0.09;
  const S = FEATHERS[k],
    mat = featherMaterial(k, E),
    cl = featherColor(S);

  featherRow(g, arm, 12, 0.7, 1, -52, 42, 1.45, 1.95, -0.02, 0.17, mat(), cl(k === 4 ? 0.55 : 0.85));
  featherRow(g, arm, 12, 0.06, 0.7, -100, -56, 1.0, 1.42, -0.05, 0.17, mat(), cl(k === 4 ? 0.5 : 0.75));
  featherRow(g, arm, 18, 0.05, 1, -104, 26, 0.72, 0.98, 0.06, 0.14, mat(0.8), cl(k === 4 ? 0.7 : 0.95));
  featherRow(g, arm, 22, 0.04, 0.99, -108, 16, 0.42, 0.56, 0.11, 0.115, mat(0.6), cl(1.05));
  featherRow(g, arm, 26, 0.02, 0.97, -112, 4, 0.24, 0.3, 0.155, 0.09, mat(0.5), cl(1.15));
  addMesh(
    tube(arm, t => 0.085 * (1 - t * 0.6), 40, 10),
    metal(S.c[0], 0.2, 0.5, {
      emissive: k === 4 ? '#ff5a10' : k === 2 ? '#6a4a10' : '#000',
      emissiveIntensity: 0.5,
    }),
    g,
    [0, 0, 0.1],
  );
  if (k === 2)
    for (const t of [0.32, 0.66]) {
      const v = arm.getPointAt(t);
      addGem(g, '#ffe2a0', 0.07, [v.x, v.y, 0.24]);
      addMesh(new T.TorusGeometry(0.1, 0.02, 8, 24), goldMetal(), g, [v.x, v.y, 0.21]);
    }
  if (k === 4)
    addMotes(shared, g, {
      n: 70,
      c: '#ff9a3a',
      size: 0.07,
      at: () => {
        const a = random(0.9, -1.1),
          r = random(2.1, 0.6);
        return [1.1 + Math.cos(a) * r * 0.8, 0.75 + Math.sin(a) * r * 0.8, 0.15];
      },
      rise: [0.15, 0.8, 0.1],
      speed: 0.3,
      op: 0.9,
    });
  if (k === 2)
    addMotes(shared, g, {
      n: 40,
      c: '#ffe6b0',
      size: 0.05,
      at: () => [random(3, 0.3), random(1.7, -0.7), 0.15],
      rise: [0, -0.5, 0.1],
      speed: 0.2,
      op: 0.7,
    });
  return g;
}
