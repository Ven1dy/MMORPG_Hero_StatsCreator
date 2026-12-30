/**
 * Посох «Глас Бездны». g - куда строить, c - цвет.
 */
import { addGlow } from '../../kit/glow.js';
import { glowing, metal } from '../../kit/materials.js';
import { TAU, random, vec3 } from '../../kit/math.js';
import { addMesh, extrude } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { tube } from '../../kit/tube.js';
import { addShaft, onTick } from './shaft.js';

export const voiceOfVoid = (g, c) => {
  const m = metal('#3a3150', 1, 0.24, { envMapIntensity: 2 });
  addShaft(g, metal('#2a2438', 0.8, 0.34), metal('#6d5a8c', 1, 0.25), 1);
  const s = new T.Shape();
  s.absarc(0, 0, 0.5, Math.PI * -1.28, Math.PI * 0.28, false);
  s.absarc(0, 0.17, 0.4, Math.PI * 0.14, Math.PI * -1.14, true);
  addMesh(extrude(s, 0.08, 0.025), m, g, [0, 1.95, 0]);
  const a = [];
  for (let i = 0; i <= 30; i++) {
    const t = Math.PI * (-1.12 + (1.24 * i) / 30);
    a.push(vec3(Math.cos(t) * 0.405, 2.11 + Math.sin(t) * 0.405, 0.055));
  }
  addMesh(
    tube(new T.CatmullRomCurve3(a), () => 0.012, 50, 6),
    glowing(c, 2.6),
    g,
  );
  const o = addMesh(new T.SphereGeometry(0.14, 28, 20), metal('#020204', 0.2, 0.05), g, [0, 2.08, 0]);
  const h = addMesh(new T.TorusGeometry(0.19, 0.012, 8, 48), glowing(c, 3), g, [0, 2.08, 0]);
  addGlow(c, 0.95, 0.55, [0, 2.08, -0.05], g);
  const r = [];
  for (let i = 0; i < 8; i++) r.push(addMesh(new T.TetrahedronGeometry(random(0.07, 0.035)), m, g));
  onTick(g, t => {
    h.rotation.set(1.2 + Math.sin(t) * 0.3, t * 0.7, 0);
    r.forEach((x, i) => {
      const a = -t * 0.6 + (i * TAU) / 8;
      x.position.set(
        Math.cos(a) * (0.62 + 0.08 * Math.sin(t + i)),
        2.05 + Math.sin(a * 2 + i) * 0.2,
        Math.sin(a) * 0.4,
      );
      x.rotation.set(t + i, t * 0.7, i);
    });
  });
};
