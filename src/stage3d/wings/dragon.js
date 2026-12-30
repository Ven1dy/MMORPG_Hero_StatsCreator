/**
 * Драконьи крылья: пальцы, перепонка, когти.
 */
import { metal } from '../kit/materials.js';
import { vec3 } from '../kit/math.js';
import { addMesh, smoothCurve } from '../kit/shapes.js';
import { grit } from '../kit/textures.js';
import { T } from '../kit/three.js';
import { tube } from '../kit/tube.js';
import { finger, membrane, veinTexture } from './dragon-membrane.js';

export const WRIST = vec3(1.05, 1.12, 0);

export const ROOT = vec3(0.02, -0.75, 0);

/* Концы пальцев крыла */
export const TIPS = [
  vec3(2.75, 1.95, 0.1),
  vec3(3.0, 0.75, 0.18),
  vec3(2.6, -0.45, 0.16),
  vec3(1.55, -1.05, 0.08),
  ROOT,
];

/* Драконьи крылья */
export function dragonWing(shared, k, q) {
  const g = new T.Group(),
    E = 0.3 + q * 0.09,
    vein = veinTexture(),
    bone = metal('#3a1614', 0.35, 0.42, { bumpMap: grit, bumpScale: 0.02 }),
    claw = metal('#d8c7a0', 0.2, 0.35);
  const mem = metal('#4a100e', 0.1, 0.5, {
    side: T.DoubleSide,
    emissive: '#fff',
    emissiveMap: vein,
    emissiveIntensity: 0.8 + E * 0.9,
    bumpMap: vein,
    bumpScale: 0.01,
  });
  const F = TIPS.map((t, i) => finger(i === 4 ? vec3(0, 0, 0) : WRIST, t, i === 4 ? 0.08 : 0.12 - 0.05 * i));
  for (let i = 0; i < 4; i++) addMesh(membrane(F, i), mem, g);
  vein.wrapS = T.RepeatWrapping;
  F.slice(0, 4).forEach((c, i) => {
    addMesh(
      tube(c, t => 0.055 * (1 - t * 0.85) + 0.004, 36, 8),
      bone,
      g,
    );
    const e = TIPS[i],
      k = addMesh(new T.ConeGeometry(0.035, 0.2, 6), claw, g, [e.x, e.y, e.z]);
    k.rotation.z = Math.atan2(e.y - WRIST.y, e.x - WRIST.x) - Math.PI / 2;
  });
  addMesh(
    tube(
      smoothCurve([
        [0, 0, 0],
        [0.35, 0.62, 0.05],
        [1.05, 1.12, 0],
      ]),
      t => 0.12 * (1 - t * 0.4),
      30,
      10,
    ),
    bone,
    g,
  );
  addMesh(
    tube(
      smoothCurve([
        [1.05, 1.12, 0],
        [1.08, 1.35, 0.03],
        [1.24, 1.5, 0.06],
      ]),
      t => 0.06 * (1 - t) + 0.004,
      14,
      8,
    ),
    claw,
    g,
  );
  for (let i = 0; i < 6; i++) {
    const k = addMesh(new T.ConeGeometry(0.04, 0.16, 5), bone, g, [0.12 + i * 0.17, 0.28 + i * 0.16, 0.07]);
    k.rotation.z = 0.55;
  }
  return g;
}
