/**
 * Посох «Первое пламя». g - куда строить, c - цвет.
 */
import { flameMaterial } from '../../kit/flame.js';
import { addGlow } from '../../kit/glow.js';
import { glowing, goldMetal, metal } from '../../kit/materials.js';
import { TAU } from '../../kit/math.js';
import { addMesh, smoothCurve } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { tube } from '../../kit/tube.js';
import { addShaft } from './shaft.js';

export const firstFlame = (g, c, shared) => {
  const G = metal('#4a3322', 1, 0.35),
    B = goldMetal(0.9);
  addShaft(g, metal('#241712', 0.4, 0.55), B);
  const b = new T.LatheGeometry(
    [
      [0, 0],
      [0.12, 0.02],
      [0.24, 0.14],
      [0.27, 0.24],
      [0.23, 0.22],
      [0, 0.1],
    ].map(p => new T.Vector2(...p)),
    24,
  );
  addMesh(b, G, g, [0, 1.4, 0]);
  for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7,
      x = Math.cos(a),
      z = Math.sin(a);
    addMesh(
      tube(
        smoothCurve([
          [x * 0.25, 1.6, z * 0.25],
          [x * 0.33, 1.85, z * 0.33],
          [x * 0.22, 2.15, z * 0.22],
          [0, 2.36, 0],
        ]),
        t => 0.022 * (1 - t * 0.4),
        22,
        6,
      ),
      i % 2 ? G : B,
      g,
    );
  }
  for (const y of [1.63, 1.9])
    addMesh(new T.TorusGeometry(y > 1.7 ? 0.32 : 0.265, 0.02, 8, 36), B, g, [0, y, 0]).rotation.x =
      Math.PI / 2;
  addMesh(new T.ConeGeometry(0.05, 0.25, 6), B, g, [0, 2.45, 0]);
  const f = addMesh(new T.PlaneGeometry(1, 1), flameMaterial(shared, c), g, [0, 1.95, 0]);
  f.scale.set(0.75, 0.95, 1);
  f.userData.fx = 1;
  const o = addMesh(new T.IcosahedronGeometry(0.09, 1), glowing(c, 2.6), g, [0, 1.72, 0]);
  addGlow(c, 1.3, 0.7, [0, 1.9, 0], g);
};
