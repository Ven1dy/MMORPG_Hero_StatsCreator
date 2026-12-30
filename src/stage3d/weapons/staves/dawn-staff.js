/**
 * Посох «Посох рассвета». g - куда строить, c - цвет.
 */
import { addGlow } from '../../kit/glow.js';
import { glowing, goldMetal, metal } from '../../kit/materials.js';
import { TAU } from '../../kit/math.js';
import { addMesh, smoothCurve } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { tube } from '../../kit/tube.js';
import { addShaft, onTick } from './shaft.js';

export const dawnStaff = (g, c) => {
  const G = goldMetal(1.1);
  addShaft(g, metal('#e6d9bd', 0.25, 0.4), G);
  const o = new T.Group();
  o.position.y = 1.98;
  g.add(o);
  addMesh(new T.TorusGeometry(0.36, 0.035, 12, 64), G, o);
  addMesh(new T.TorusGeometry(0.3, 0.012, 8, 64), glowing(c, 2.4), o);
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16,
      k = addMesh(new T.ConeGeometry(0.034, i % 2 ? 0.14 : 0.3, 4), G, o, [
        Math.cos(a) * (i % 2 ? 0.45 : 0.52),
        Math.sin(a) * (i % 2 ? 0.45 : 0.52),
        0,
      ]);
    k.rotation.z = a - Math.PI / 2;
  }
  for (const s of [1, -1])
    addMesh(
      tube(
        smoothCurve([
          [0, 1.4],
          [s * 0.16, 1.48],
          [s * 0.27, 1.68],
        ]),
        t => 0.04 * (1 - t * 0.5),
        18,
        8,
      ),
      G,
      g,
    );
  const k = addMesh(new T.IcosahedronGeometry(0.13, 1), glowing(c, 2.2), o),
    r1 = addMesh(new T.TorusGeometry(0.2, 0.01, 8, 48), G, o);
  addGlow(c, 1.3, 0.75, [0, 0, 0], o);
  onTick(g, t => {
    k.rotation.set(t * 0.8, t, 0);
    k.position.y = Math.sin(t * 1.6) * 0.03;
    r1.rotation.set(t * 0.9, t * 0.6, 0);
  });
};
