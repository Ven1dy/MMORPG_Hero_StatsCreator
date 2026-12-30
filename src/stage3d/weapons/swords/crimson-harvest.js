/**
 * Меч «Багровая жатва». g - куда строить, c - цвет.
 */
import { bladeGeometry } from '../../kit/blade.js';
import { glowing, metal, steelMetal } from '../../kit/materials.js';
import { vec3 } from '../../kit/math.js';
import { addGem, addMesh, smoothCurve } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { tube } from '../../kit/tube.js';
import { addHilt } from './hilt.js';

export const crimsonHarvest = (g, c) => {
  const L = 2.35;
  addMesh(
    bladeGeometry(t => {
      const o = Math.sin(t * 24) * 0.05 * (1 - t * 0.6),
        w = 0.135 * (1 - t ** 5);
      return [o - w - 1e-3, o + w + 1e-3, 0.27 + t * L, 0.27 + t * L, 0.045 * (1 - t * 0.6)];
    }, 110),
    steelMetal('#8d3a3a', 0.22),
    g,
  );
  const G = addHilt(g, c, { metal: metal('#3b2a2c', 1, 0.3), grip: '#200808' }),
    p = [];
  for (let i = 0; i <= 50; i++) {
    const t = (i / 50) * 0.88;
    p.push(vec3(Math.sin(t * 24) * 0.05 * (1 - t * 0.6), 0.3 + t * L, 0));
  }
  for (const z of [0.034, -0.034]) {
    const q = new T.CatmullRomCurve3(p.map(v => v.clone().setZ(z)));
    addMesh(
      tube(q, t => 0.016 * (1 - t * 0.7), 90, 6, 0.4),
      glowing(c, 2.6),
      g,
    );
  }
  for (const s of [1, -1]) {
    addMesh(
      tube(
        smoothCurve([
          [0, 0.24],
          [s * 0.25, 0.2],
          [s * 0.48, 0.34],
          [s * 0.5, 0.62],
        ]),
        t => 0.06 * (1 - t) + 0.006,
        26,
        8,
      ),
      G,
      g,
    );
    addMesh(
      tube(
        smoothCurve([
          [s * 0.1, 0.22],
          [s * 0.28, 0.08],
          [s * 0.3, -0.1],
        ]),
        t => 0.04 * (1 - t) + 0.004,
        18,
        8,
      ),
      G,
      g,
    );
  }
  addGem(g, c, 0.1, [0, 0.25, 0.06]);
  addGem(g, c, 0.08, [0, -0.34, 0]);
};
