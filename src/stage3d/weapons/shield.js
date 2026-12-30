/**
 * Щит воина.
 */
import { clamp, lerp } from '../../core/math.js';
import { addGlow } from '../kit/glow.js';
import { goldMetal, metal } from '../kit/materials.js';
import { TAU, color } from '../kit/math.js';
import { addGem, addMesh, extrude, mirror, shape } from '../kit/shapes.js';
import { grit } from '../kit/textures.js';
import { T } from '../kit/three.js';

/* Выгнуть пластину: a - сила */
export const bendPlate = (ge, a) => {
  const p = ge.attributes.position;
  for (let k = 0; k < p.count; k++)
    p.setZ(k, p.getZ(k) - (p.getX(k) ** 2 * 0.55 + p.getY(k) ** 2 * 0.12) * a);
  ge.computeVertexNormals();
  return ge;
};

/* Контур щита и поле внутри обода */
export const SHIELD_OUTLINE = mirror([
  [0, 0.78],
  [0.3, 0.74],
  [0.62, 0.82],
  [0.66, 0.3],
  [0.5, -0.35],
  [0, -0.98],
]);

export const SHIELD_FIELD = SHIELD_OUTLINE.map(p => [p[0] * 0.84, p[1] * 0.85]);

/* Сетка поля, подогнанная под контур */
export function fieldGeometry() {
  const x = new T.PlaneGeometry(1.2, 1.9, 14, 20),
    a = x.attributes.position,
    poly = SHIELD_FIELD;
  for (let k = 0; k < a.count; k++) {
    const y = clamp(a.getY(k) * 0.94 - 0.08, -0.83, 0.68);
    let w = 0;
    for (let j = 0; j < poly.length; j++) {
      const [p1, p2] = [poly[j], poly[(j + 1) % poly.length]];
      if ((p1[1] - y) * (p2[1] - y) <= 0 && p1[1] !== p2[1])
        w = Math.max(w, Math.abs(lerp(p1[0], p2[0], (y - p1[1]) / (p2[1] - p1[1]))));
    }
    a.setXY(k, (a.getX(k) / 0.6) * w, y);
  }
  return x;
}

/* Щит воина: c - цвет камня, q - качество */
export function buildShield(c, q) {
  const g = new T.Group(),
    G = goldMetal();
  const rim = shape(SHIELD_OUTLINE);
  rim.holes.push(new T.Path(SHIELD_FIELD.map(p => new T.Vector2(...p))));
  addMesh(bendPlate(extrude(rim, 0.08, 0.035), 1), G, g);
  addMesh(
    bendPlate(fieldGeometry(), 1),
    metal(color(c).multiplyScalar(0.1).lerp(color('#0d1418'), 0.55), 0.55, 0.42, {
      side: T.DoubleSide,
      bumpMap: grit,
      bumpScale: 0.006,
    }),
    g,
  );
  addMesh(
    bendPlate(
      extrude(
        [
          [-0.05, 0.64],
          [0.05, 0.64],
          [0.05, -0.78],
          [-0.05, -0.78],
        ],
        0.04,
        0.02,
      ),
      1,
    ),
    G,
    g,
  );
  const e = new T.Group();
  e.position.z = 0.03;
  g.add(e);
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8,
      m = addMesh(
        extrude(
          [
            [-0.06, 0],
            [0, k % 2 ? 0.36 : 0.56],
            [0.06, 0],
          ],
          0.03,
          0.015,
        ),
        G,
        e,
      );
    m.rotation.z = a;
  }
  addMesh(new T.SphereGeometry(0.17, 24, 16), G, e).scale.z = 0.55;
  addGem(e, c, 0.12, [0, 0, 0.1]);
  for (const [x, y] of [
    [0.5, 0.62],
    [-0.5, 0.62],
    [0.42, -0.25],
    [-0.42, -0.25],
    [0, -0.8],
  ]) {
    const m = addGem(g, c, 0.045, [x * 1.05, y * 1.05, 0]);
    m.position.z = 0.08 - (x * x * 0.55 + y * y * 0.12);
  }
  addGlow(c, 1.1, 0.05 + q * 0.012, [0, 0, 0.16], g);
  return g;
}
