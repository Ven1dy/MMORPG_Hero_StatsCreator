/**
 * Низ поддоспешного тела: штаны и сапоги-основа. Ответ - массивы mold().
 * Формы вылеплены по rig.js и не выходят за LIMB больше чем на 0,02.
 */
import { level, mix, near, shift } from './body-folds.js';
import { LIMB, RIG, SIDES } from './rig.js';
import { blend, blob, bone, chain, loft, reshape } from './sculpt-forms.js';
import { mold } from './sculpt-mold.js';

/* Штаны: таз и ноги до середины голени */
export function legsShape() {
  const forms = [
    loft(
      [
        [1.74, 0.27, 0.19, 0],
        [1.88, 0.305, 0.21, -0.005],
        [2.02, 0.275, 0.19, 0],
      ],
      0.05,
    ),
  ];
  for (const [s, k] of SIDES) {
    const h = RIG.hip[s],
      n = RIG.knee[s],
      a = RIG.ankle[s];
    forms.push(
      blob([k * 0.13, 1.86, -0.1], [0.15, 0.16, 0.13], 0.08),
      bone(h, n, LIMB.hip - 0.005, LIMB.knee, 0.05),
      blob(shift(mix(h, n, 0.42), k * 0.02, 0, 0.035), [0.145, 0.3, 0.14], 0.08, k * -0.12),
      blob(shift(n, 0, 0.01, 0.05), [0.09, 0.1, 0.085], 0.06),
      ...chain(
        [
          [...n, LIMB.knee - 0.01],
          [...shift(mix(n, a, 0.33), 0, 0, -0.045), 0.128],
          [...shift(mix(n, a, 0.7), 0, 0, -0.01), 0.098],
          [...a, LIMB.ankle],
        ],
        0.05,
      ),
    );
  }
  const [kneeR, kneeL] = SIDES.map(([s]) => near(RIG.knee[s], 0.22)),
    [groinR, groinL] = SIDES.map(([s]) => near([RIG.hip[s][0] * 0.5, 1.66, 0.1], 0.2)),
    fold = (x, y, z) => {
      const n = x < 0 ? kneeR(x, y, z) : kneeL(x, y, z),
        g = x < 0 ? groinR(x, y, z) : groinL(x, y, z),
        c = level(y - 0.55, 0.16);
      let a = 0;
      if (n) a += n * (z < 0.06 ? 1.2 : 0.55) * Math.sin(y * 44 + Math.sin(x * 21 + z * 14) * 2.4);
      if (g) a += g * Math.sin(y * 34 + Math.abs(x) * 44);
      if (c) a += c * 0.55 * Math.sin(y * 40 + Math.sin(x * 18 + z * 11) * 2.2);
      return a * 0.009;
    };
  return mold(blend(forms, fold), [-0.62, 0.12, -0.42, 0.66, 2.08, 0.4], 0.034);
}

/* Сапог-основа: голенище, подъем, носок и каблук; подошва плоская */
export function bootShape(s) {
  const a = RIG.ankle[s],
    t = RIG.toe[s],
    n = RIG.knee[s],
    dx = t[0] - a[0],
    dz = t[2] - a[2],
    on = (k, y) => [a[0] + dx * k, y, a[2] + dz * k],
    cuff = mix(a, n, 0.42),
    bend = near(a, 0.13);
  const f = blend(
      [
        ...chain(
          [
            [...cuff, 0.132],
            [...mix(a, n, 0.2), 0.108],
            [...a, 0.1],
            [...on(-0.12, 0.09), 0.088],
          ],
          0.05,
        ),
        bone(a, on(0.68, 0.075), 0.095, 0.078, 0.07),
        bone(on(0.6, 0.06), on(0.98, 0.05), 0.092, 0.062, 0.05),
        bone(on(-0.16, 0.05), on(0.55, 0.05), 0.08, 0.085, 0.05),
        bone(shift(cuff, 0, -0.005, 0), shift(cuff, 0, 0.012, 0), 0.142, 0.142, 0.015),
      ],
      (x, y, z) => bend(x, y, z) * 0.007 * Math.sin(y * 62 - z * 30),
    );
  /* Подошва и верх голенища срезаны плоско */
  return mold(reshape(f, (d, x, y) => Math.max(d, 0.012 - y, y - cuff[1] - 0.03)), [a[0] - 0.3, -0.03, a[2] - 0.25, a[0] + 0.4, cuff[1] + 0.09, a[2] + 0.55], 0.023);
}
