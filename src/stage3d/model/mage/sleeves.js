/**
 * Широкие рукава: идут по плечу, локтю и предплечью, раструб свисает вниз, отворот со шитьем.
 */
import { TAU } from '../../kit/math.js';
import { SIDES } from '../rig.js';
import { armAxis, onArm, ragged } from './form.js';
import { cord } from './metal.js';
import { mix, step } from './numbers.js';
import { laceBand } from './ornament.js';
import { sheet } from './weave.js';

/* Конец рукава по оси руки */
const END = 0.65;

export function addSleeves(F) {
  for (const [side] of SIDES) sleeve(F, armAxis(side), side === 'r' ? 0 : 1.7);
}

function sleeve(F, at, seed) {
  const { q } = F.mats,
    worn = q === 0,
    bell = [0.03, 0.07, 0.08, 0.09, 0.12, 0.13, 0.14, 0.16, 0.17, 0.18, 0.19][q];
  /* u - вокруг руки от низа, v - вдоль; низ раструба длиннее верха и провисает */
  const f = (u, v, k = 0) => {
    const a = u * TAU,
      under = Math.pow(Math.max(0, Math.cos(a)), 1.4),
      flare = Math.pow(step(0.38, 1, v), 1.5),
      cut = worn ? 0.12 * ragged(a, seed) : 0,
      t = v * (END - 0.03 * Math.cos(a) - cut),
      wrinkle =
        0.016 * Math.sin(v * 44 + Math.sin(a + seed) * 2.4 + 1.3 * Math.sin(a * 2)) * step(0.12, 0.4, v) * step(0.95, 0.6, v),
      pleat = 0.034 * flare * Math.sin(a * 6 + seed + v * 2),
      base = mix(0.17, 0.142, step(0, 0.5, v)),
      p = onArm(at, t, a, base + bell * flare * (0.75 + 0.5 * under) + wrinkle + pleat + k);
    return [p.x, p.y - flare * under * bell * 1.5, p.z - flare * under * 0.05];
  };
  const shade = (u, v) => {
    const a = u * TAU,
      w = Math.sin(v * 44 + Math.sin(a + seed) * 2.4 + 1.3 * Math.sin(a * 2)) * step(0.1, 0.4, v) * step(0.95, 0.6, v);
    return (
      mix(0.68, 1.1, 0.5 + 0.5 * w) * mix(0.72, 1, 0.5 + 0.5 * Math.sin(a * 6 + seed + v * 2)) * mix(0.6, 1, step(0.05, 0.3, v))
    );
  };
  F.add('cloth', sheet(f, { nu: 36, nv: 22, closed: true, shade }));
  if (worn) return;
  const from = q > 3 ? 0.84 : 0.92,
    ring = (v, k) => Array.from({ length: 36 }, (_, i) => f(i / 36, v, k)),
    fold = (u, v) => f(u, mix(from, 1.005, v), 0.01);
  F.add('lining', sheet(fold, { nu: 36, nv: 2, closed: true, shade: u => 0.85 + 0.25 * Math.sin(u * TAU * 6 + seed) }));
  F.add('trim', cord(ring(1, 0.004), 0.011, { closed: true, n: 48, seg: 5 }));
  F.add('trim', cord(ring(from, 0.01), 0.008, { closed: true, n: 48, seg: 4 }));
  if (q > 3) laceBand(F, (u, v) => f(u, mix(from + 0.015, 0.985, v), 0.016), 36, { out: undefined });
}
