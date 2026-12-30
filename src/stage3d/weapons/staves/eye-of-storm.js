/**
 * Посох «Око бури». g - куда строить, c - цвет.
 */
import { addGlow } from '../../kit/glow.js';
import { crystal, goldMetal, metal } from '../../kit/materials.js';
import { TAU, color, random, vec3 } from '../../kit/math.js';
import { addMesh, smoothCurve } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { tube } from '../../kit/tube.js';
import { addShaft, onTick } from './shaft.js';

export const eyeOfStorm = (g, c) => {
  const G = goldMetal(),
    d = metal('#2a2f3f', 0.8, 0.35);
  addShaft(g, d, G);
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5 + 0.3,
      x = Math.cos(a),
      z = Math.sin(a);
    addMesh(
      tube(
        smoothCurve([
          [0, 1.4, 0],
          [x * 0.2, 1.55, z * 0.2],
          [x * 0.32, 1.85, z * 0.32],
          [x * 0.2, 2.2, z * 0.2],
          [x * 0.06, 2.3, z * 0.06],
        ]),
        t => 0.045 * (1 - t) + 0.006,
        26,
        8,
      ),
      G,
      g,
    );
  }
  const o = addMesh(
    new T.SphereGeometry(0.19, 32, 24),
    crystal(c, 1.1, { flatShading: false }),
    g,
    [0, 1.85, 0],
  );
  addGlow(c, 1.1, 0.7, [0, 1.85, 0], g);
  const N = 54,
    p = new Float32Array(N * 6),
    lg = new T.BufferGeometry();
  lg.setAttribute('position', new T.BufferAttribute(p, 3));
  const l = new T.LineSegments(
    lg,
    new T.LineBasicMaterial({
      color: color(c).lerp(color('#fff'), 0.5).multiplyScalar(4),
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  l.frustumCulled = false;
  l.userData.fx = 1;
  g.add(l);
  let nx = 0;
  const go = () => {
    let k = 0;
    for (let b = 0; b < 6; b++) {
      const a = random(TAU),
        e = random(1.3, -1.3);
      let v = vec3(0, 1.85, 0);
      const D = vec3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e));
      for (let i = 0; i < 9; i++) {
        const n = vec3(0, 1.85, 0)
          .addScaledVector(D, 0.05 * (i + 1) + 0.06)
          .add(vec3(random(0.06, -0.06), random(0.06, -0.06), random(0.06, -0.06)));
        p.set([v.x, v.y, v.z, n.x, n.y, n.z], k * 6);
        k++;
        v = n;
      }
    }
    lg.attributes.position.needsUpdate = true;
  };
  go();
  onTick(g, t => {
    if (t > nx) {
      nx = t + random(0.12, 0.05);
      go();
    }
  });
};
