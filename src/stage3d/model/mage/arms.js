/**
 * Наручи и перчатки: гильза на предплечье, гребень с камнем, пластина на тыле кисти.
 */
import { TAU, vec3 } from '../../kit/math.js';
import { SIDES } from '../rig.js';
import { armAxis, onArm } from './form.js';
import { jewel } from './gems.js';
import { addPlate, cord } from './metal.js';
import { mix } from './numbers.js';
import { runeCell } from './ornament.js';
import { sheet } from './weave.js';

export function addBracers(F) {
  const { q } = F.mats;
  for (const [side, s] of SIDES) {
    const at = armAxis(side),
      worn = q < 1,
      f = (u, v) => {
        const a = u * TAU,
          wind = worn ? 0.007 * Math.abs(Math.sin(v * 17 + a * 0.5)) : 0.005 * Math.sin(a * 8) * Math.sin(v * Math.PI),
          flare = q > 3 ? 0.02 * Math.pow(v, 5) : 0,
          p = onArm(at, mix(0.5, 0.795, v), a, mix(0.122, 0.095, v) + wind + flare);
        return [p.x, p.y, p.z];
      };
    F.add(
      q > 1 ? 'plate' : 'leather',
      sheet(f, {
        nu: 28,
        nv: 10,
        closed: true,
        thick: 0.01,
        shade: (u, v) => mix(0.55, 1.05, v) * (worn ? 0.8 + 0.3 * Math.abs(Math.sin(v * 17 + u * Math.PI)) : 1),
      }),
    );
    if (!q) continue;
    for (const v of [0.6, 1])
      F.add(
        'trim',
        cord(
          Array.from({ length: 24 }, (_, i) => f(i / 24, v)),
          v === 1 ? 0.01 : 0.007,
          { closed: true, n: 40 },
        ),
      );
    if (q > 2) crest(F, at, s, q);
  }
}

/* Гребень вдоль предплечья: внешняя сторона руки */
function crest(F, at, s, q) {
  const a = Math.PI - s * 0.9,
    k = q > 6 ? 1.3 : 1,
    lift = [0.128, 0.122, 0.13, q > 6 ? 0.18 : 0.14],
    pts = [0.56, 0.65, 0.74, q > 6 ? 0.8 : 0.79].map((t, i) => onArm(at, t, a, lift[i]).toArray()),
    { d, back, out } = at(0.7),
    n = back.clone().multiplyScalar(Math.cos(a)).addScaledVector(out, Math.sin(a)),
    side = vec3().crossVectors(n, d);
  addPlate(F, {
    spine: pts,
    side: side.toArray(),
    out: n.toArray(),
    width: v => 0.052 * k * (0.55 + 0.9 * Math.sin(v * 2.6)) * Math.pow(1 - v, 0.35),
    bulge: 0.02,
    ridge: 0.01,
    rim: 0.008,
    dark: 0.85,
    nv: 10,
  });
  const p = onArm(at, 0.69, a, 0.15);
  jewel(F, p.toArray(), n.toArray(), 0.024 * k, { tall: 1.4, up: d.toArray(), sides: 6 });
  if (q > 6)
    for (const o of [-0.75, 0.75])
      runeCell(F, (x, y) => onArm(at, 0.74 + (0.5 - y) * 0.06, a + o + (x - 0.5) * 0.4, 0.118).toArray(), o > 0 ? 2 : 5);
}
