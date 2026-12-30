/**
 * Лук «Шепот леса». g - куда строить, c - цвет.
 */
import { leafGeometry } from '../../kit/feather.js';
import { metal } from '../../kit/materials.js';
import { TAU, color, random, vec3 } from '../../kit/math.js';
import { addGem, addMesh, smoothCurve } from '../../kit/shapes.js';
import { grit } from '../../kit/textures.js';
import { T } from '../../kit/three.js';
import { tube } from '../../kit/tube.js';
import { addLimbs, addStringAndArrow } from './parts.js';

export const forestWhisper = (g, c) => {
  const w = metal('#6b4526', 0.05, 0.75, { bumpMap: grit, bumpScale: 0.03 }),
    P = [
      [0, 0],
      [0.0, 0.35],
      [0.1, 0.8],
      [0.3, 1.25],
      [0.5, 1.55],
      [0.42, 1.78],
    ];
  addLimbs(g, P, t => 0.075 * (1 - t * 0.75), w);
  for (const o of [0, 2.1, 4.2])
    for (const s of [1, -1]) {
      const c2 = smoothCurve(P.map(p => [p[0], p[1] * s])),
        q = [];
      for (let i = 0; i <= 26; i++) {
        const t = i / 26,
          v = c2.getPointAt(t);
        q.push(
          vec3(
            v.x + Math.cos(t * 15 + o) * 0.075 * (1 - t * 0.6),
            v.y,
            Math.sin(t * 15 + o) * 0.075 * (1 - t * 0.6),
          ),
        );
      }
      addMesh(
        tube(new T.CatmullRomCurve3(q), t => 0.022 * (1 - t * 0.7), 60, 6),
        o ? w : metal('#3f5c2c', 0.05, 0.7),
        g,
      );
      if (!o)
        for (let i = 2; i < 26; i += 2) {
          const v = q[i],
            l = addMesh(
              leafGeometry,
              metal(color(c).lerp(color('#3f7a2c'), 0.45), 0.1, 0.45, {
                emissive: c,
                emissiveIntensity: 0.35,
                side: T.DoubleSide,
              }),
              g,
              [v.x, v.y, v.z],
            );
          l.rotation.set(random(0.6, -0.6), random(0.8, -0.8), random(TAU));
          l.scale.setScalar(random(1.3, 0.7));
        }
    }
  for (let i = 0; i < 8; i++) {
    const s = i % 2 ? 1 : -1,
      k = addMesh(new T.ConeGeometry(0.02, 0.13, 5), w, g, [-0.04 + 0.1 * (i / 8), s * (0.35 + i * 0.12), 0]);
    k.rotation.z = Math.PI / 2 + s * 0.3;
  }
  addGem(g, c, 0.07, [0, 0.24, 0.07]);
  addStringAndArrow(g, c, 0.43, 1.76);
};
