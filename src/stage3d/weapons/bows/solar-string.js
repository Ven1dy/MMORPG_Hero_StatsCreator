/**
 * Лук «Солнечная тетива». g - куда строить, c - цвет.
 */
import { glowing, goldMetal } from '../../kit/materials.js';
import { TAU } from '../../kit/math.js';
import { addMesh, smoothCurve } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { addLimbs, addStringAndArrow } from './parts.js';

export const solarString = (g, c) => {
  const G = goldMetal(1.1),
    P = [
      [0, 0],
      [-0.02, 0.35],
      [0.08, 0.85],
      [0.34, 1.3],
      [0.62, 1.55],
    ];
  addLimbs(g, P, t => 0.075 * (1 - t * 0.5), G);
  for (const s of [1, -1]) {
    const c2 = smoothCurve(P.map(p => [p[0], p[1] * s]));
    for (let i = 0; i < 9; i++) {
      const t = 0.14 + i * 0.1,
        v = c2.getPointAt(t),
        d = c2.getTangentAt(t),
        k = addMesh(new T.ConeGeometry(0.034, i % 2 ? 0.2 : 0.36, 4), G, g, [v.x, v.y, 0]),
        an = Math.atan2(d.y, d.x) + (s * Math.PI) / 2;
      k.position.x += Math.cos(an) * 0.12;
      k.position.y += Math.sin(an) * 0.12;
      k.rotation.z = an - Math.PI / 2;
    }
  }
  const o = new T.Group();
  o.position.set(-0.05, 0.27, 0.07);
  g.add(o);
  addMesh(new T.CylinderGeometry(0.13, 0.13, 0.05, 32), glowing(c, 1.8), o).rotation.x = Math.PI / 2;
  addMesh(new T.TorusGeometry(0.15, 0.025, 8, 36), G, o);
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12,
      k = addMesh(new T.ConeGeometry(0.025, i % 2 ? 0.1 : 0.18, 4), G, o, [
        Math.cos(a) * 0.22,
        Math.sin(a) * 0.22,
        0,
      ]);
    k.rotation.z = a - Math.PI / 2;
  }
  addStringAndArrow(g, c, 0.62, 1.54);
};
