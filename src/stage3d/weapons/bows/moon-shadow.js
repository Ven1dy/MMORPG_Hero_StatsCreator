/**
 * Лук «Лунная тень». g - куда строить, c - цвет.
 */
import { glowing, goldMetal, metal } from '../../kit/materials.js';
import { vec3 } from '../../kit/math.js';
import { addMesh, extrude } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { tube } from '../../kit/tube.js';
import { addStringAndArrow } from './parts.js';

export const moonShadow = (g, c) => {
  const q = (cx, y = 1.6) => new T.QuadraticBezierCurve3(vec3(0.44, y), vec3(cx, 0), vec3(0.44, -y)),
    A = q(-0.72).getPoints(40),
    I = q(-0.2, 1.52).getPoints(40).reverse(),
    dk = metal('#3a3150', 1, 0.26, { envMapIntensity: 2 });
  addMesh(
    extrude(
      [...A, ...I].map(v => [v.x, v.y]),
      0.08,
      0.03,
    ),
    dk,
    g,
  );
  addMesh(
    tube(
      new T.CatmullRomCurve3(
        q(-0.24, 1.46)
          .getPoints(40)
          .map(v => v.setZ(0.075)),
      ),
      t => 0.008 + 0.012 * Math.sin(t * Math.PI),
      70,
      6,
    ),
    glowing(c, 2.2),
    g,
  );
  for (let i = 0; i < 9; i++) {
    const t = 0.1 + i * 0.1,
      Q = q(-0.72),
      v = Q.getPoint(t),
      d = Q.getTangent(t),
      an = Math.atan2(d.y, d.x) - Math.PI / 2,
      k = addMesh(new T.ConeGeometry(0.045, i % 2 ? 0.2 : 0.34, 4), dk, g, [
        v.x + Math.cos(an) * 0.1,
        v.y + Math.sin(an) * 0.1,
        0,
      ]);
    k.rotation.z = an - Math.PI / 2;
  }
  const o = addMesh(
    new T.SphereGeometry(0.12, 24, 18),
    metal('#07060a', 0.6, 0.1, { emissive: c, emissiveIntensity: 0.3 }),
    g,
    [-0.02, 0.26, 0.05],
  );
  addMesh(new T.TorusGeometry(0.16, 0.014, 8, 40), goldMetal(), g, [-0.02, 0.26, 0.05]);
  addStringAndArrow(g, c, 0.43, 1.52);
};
