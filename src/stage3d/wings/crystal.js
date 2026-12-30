/**
 * Кристальные крылья.
 */
import { lerp } from '../../core/math.js';
import { crystal, glowing } from '../kit/materials.js';
import { color, random } from '../kit/math.js';
import { addMotes } from '../kit/motes.js';
import { shardGeometry } from '../kit/shard.js';
import { T } from '../kit/three.js';
import { DEGREE, wingArm } from './arm.js';

/* Кристальные крылья */
export function crystalWing(shared, k, q) {
  const g = new T.Group(),
    arm = wingArm(),
    E = 0.3 + q * 0.09;
  const m = crystal('#4fa8dc', 0.05 + E * 0.09, {
      transparent: true,
      opacity: 0.86,
      envMapIntensity: 1.3,
      color: color('#6fb4d8'),
    }),
    core = glowing('#7fdcff', 0.55 + E * 0.45),
    put = (n, t0, t1, a0, a1, l0, l1, z, r) => {
      const A = new T.InstancedMesh(shardGeometry(r, 1), m, n),
        B = new T.InstancedMesh(shardGeometry(r * 0.3, 0.86), core, n),
        o = new T.Object3D();
      o.rotation.order = 'ZYX';
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1),
          v = arm.getPointAt(lerp(t0, t1, u));
        o.position.set(v.x, v.y, z + (i % 2) * 0.05);
        o.rotation.set(random(0.16, -0.16), i, (lerp(a0, a1, u) + random(3, -3) - 90) * DEGREE);
        o.scale.set(1, lerp(l0, l1, Math.sin(u * Math.PI * 0.55)) * (i % 2 ? 0.82 : 1), 0.7);
        o.updateMatrix();
        A.setMatrixAt(i, o.matrix);
        B.setMatrixAt(i, o.matrix);
      }
      A.frustumCulled = B.frustumCulled = false;
      g.add(A, B);
    };
  put(11, 0.62, 1, -56, 44, 1.35, 2.0, -0.02, 0.105);
  put(11, 0.08, 0.66, -102, -58, 0.85, 1.35, 0, 0.095);
  put(16, 0.05, 1, -106, 30, 0.5, 0.8, 0.1, 0.075);
  put(20, 0.02, 0.98, -110, 14, 0.24, 0.36, 0.17, 0.055);
  addMotes(shared, g, {
    n: 46,
    c: '#c8f4ff',
    size: 0.05,
    at: () => [random(3, 0.2), random(1.9, -0.7), random(0.3, -0.1)],
    rise: [0, -0.4, 0.1],
    speed: 0.18,
    op: 0.9,
  });
  return g;
}
