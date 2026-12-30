/**
 * Перчатки: манжета, пластины на кулаке с древком и на свободной ладони.
 */
import { TAU, vec3 } from '../../kit/math.js';
import { grip } from '../body-hands.js';
import { RIG, SIDES } from '../rig.js';
import { armAxis, onArm } from './form.js';
import { jewel } from './gems.js';
import { addPlate, cord } from './metal.js';
import { mix } from './numbers.js';
import { sheet } from './weave.js';

export function addGloves(F) {
  const { q } = F.mats;
  for (const [side, s] of SIDES) {
    const at = armAxis(side),
      cuff = (u, v) => onArm(at, mix(0.82, 0.77, v), u * TAU, mix(0.084, 0.106, v * v)).toArray();
    F.add('leather', sheet(cuff, { nu: 26, nv: 4, closed: true, thick: 0.008 }));
    if (q)
      F.add(
        'trim',
        cord(
          Array.from({ length: 20 }, (_, i) => cuff(i / 20, 1)),
          0.007,
          { closed: true, n: 32, seg: 5 },
        ),
      );
    if (q < 2) continue;
    side === 'r' ? fistPlates(F, q) : palmPlates(F, side, s, q);
  }
}

/* Правая кисть сжимает древко: пластины обходят его снаружи пальцев */
export function fistPlates(F, q) {
  const g = grip('m', 'r'),
    at = (deg, y, r) => {
      const a = (deg * Math.PI) / 180;
      return g.at
        .clone()
        .addScaledVector(g.inner, -Math.cos(a) * r)
        .addScaledVector(g.up, y)
        .addScaledVector(g.front, Math.sin(a) * r)
        .toArray();
    },
    o = { side: g.up.toArray(), bulge: 0.01, rim: 0.006, thick: 0.007, dark: 0.9, nv: 7 };
  addPlate(F, {
    ...o,
    out: vec3(...at(-12, 0, 1))
      .sub(g.at)
      .toArray(),
    spine: [at(-48, 0.02, 0.118), at(-15, 0.01, 0.124), at(24, 0.0, 0.124)],
    width: v => mix(0.045, 0.074, v),
  });
  jewel(
    F,
    at(-12, 0.01, 0.132),
    vec3(...at(-12, 0, 1))
      .sub(g.at)
      .toArray(),
    0.02,
    { tall: 1.2 },
  );
  if (q > 3)
    [0.066, 0.023, -0.02, -0.06].forEach(y =>
      addPlate(F, {
        ...o,
        out: vec3(...at(62, 0, 1))
          .sub(g.at)
          .toArray(),
        segs: 12,
        small: true,
        spine: [at(34, y, 0.121), at(62, y, 0.117), at(94, y, 0.11)],
        width: v => 0.021 * Math.pow(1 - v * 0.9, 0.5),
        rim: 0.0035,
        nv: 5,
      }),
    );
}

/* Левая кисть свободна: пластина на тыле ладони */
export function palmPlates(F, side, s, q) {
  const w = vec3(...RIG.wrist[side]),
    front = vec3(...RIG.fist[side])
      .sub(w)
      .normalize(),
    inner = vec3(-s, -0.25, 0.1);
  inner.addScaledVector(front, -inner.dot(front)).normalize();
  const up = front.clone().cross(inner),
    at = (c, a, y = 0) => w.clone().addScaledVector(front, c).addScaledVector(inner, -a).addScaledVector(up, y).toArray();
  addPlate(F, {
    spine: [at(0.02, 0.066), at(0.08, 0.058), at(0.15, 0.044)],
    side: up.toArray(),
    out: inner.clone().negate().toArray(),
    width: v => mix(0.04, 0.07, v),
    bulge: 0.012,
    rim: 0.006,
    thick: 0.007,
    dark: 0.9,
    nv: 7,
  });
  jewel(F, at(0.08, 0.074), inner.clone().negate().toArray(), 0.02, { tall: 1.2 });
}
