/**
 * Верх поддоспешного тела: торс с руками до запястий и голова под шлем. Ответ - массивы mold().
 * Формы вылеплены по rig.js и не выходят за GIRTH и LIMB больше чем на 0,02.
 */
import { level, mix, near, shift } from './body-folds.js';
import { GIRTH, LIMB, RIG, SIDES } from './rig.js';
import { blend, blob, bone, carve, chain, loft } from './sculpt-forms.js';
import { mold } from './sculpt-mold.js';

/* Стеганая куртка: торс, плечи, руки */
export function torsoShape() {
  const rows = GIRTH.filter(g => g[0] < 3.05).map(([y, a, b]) => [y, a * 0.96, b * 0.95, y > 2.3 && y < 2.9 ? 0.01 : 0]),
    forms = [loft(rows, 0.06)];
  for (const [s, k] of SIDES) {
    const { [s]: sh } = RIG.shoulder,
      el = RIG.elbow[s],
      wr = RIG.wrist[s];
    forms.push(
      /* трапеция, ключица, грудь, широчайшая */
      bone([k * 0.05, 3.06, -0.03], [k * 0.4, 2.92, -0.02], 0.075, 0.075, 0.12),
      blob([k * 0.18, 2.72, 0.13], [0.19, 0.14, 0.12], 0.05, k * 0.25),
      blob([k * 0.26, 2.56, -0.06], [0.13, 0.26, 0.16], 0.1, k * -0.2),
      blob([k * 0.2, 2.76, -0.13], [0.17, 0.16, 0.1], 0.08),
      /* дельта, плечо с бицепсом, предплечье */
      blob(shift(sh, k * 0.005, -0.03, 0), [LIMB.shoulder, 0.175, LIMB.shoulder], 0.08, k * 0.35),
      bone(sh, el, LIMB.shoulder - 0.015, LIMB.elbow, 0.05),
      blob(shift(mix(sh, el, 0.5), 0, 0, 0.03), [0.105, 0.17, 0.1], 0.06, k * 0.4),
      ...chain(
        [
          [...el, LIMB.elbow],
          [...mix(el, wr, 0.3), LIMB.elbow + 0.008],
          [...wr, LIMB.wrist],
        ],
        0.03,
      ),
      blob(shift(el, k * 0.01, 0, -0.05), [0.06, 0.07, 0.06], 0.05),
    );
  }
  /* ложбинка на груди и вдоль спины */
  forms.push(carve(bone([0, 2.9, 0.33], [0, 2.3, 0.29], 0.06, 0.05, 0.06)));
  forms.push(carve(bone([0, 2.9, -0.32], [0, 2.1, -0.27], 0.06, 0.05, 0.07)));
  const [elbow, shoulder, wrist] = [['elbow', 0.2], ['shoulder', 0.17], ['wrist', 0.12]].map(([name, r]) => {
      const [a, b] = SIDES.map(([s]) => near(RIG[name][s], r));
      return (x, y, z) => a(x, y, z) + b(x, y, z);
    }),
    fold = (x, y, z) => {
      const e = elbow(x, y, z),
        s = shoulder(x, y + 0.13, z),
        w = wrist(x, y, z),
        c = level(y - 2.13, 0.14);
      let a = 0;
      if (e) a += e * Math.sin(y * 62 + x * 24 + Math.sin(z * 19) * 1.6);
      if (s) a += s * 0.6 * Math.sin(y * 38 - Math.abs(x) * 40 + z * 12);
      if (w) a += w * 0.6 * Math.sin((y - z) * 60);
      if (c) a += c * 0.9 * Math.sin(y * 55 + Math.sin(x * 9 + z * 5) * 2.2);
      return a * 0.0085;
    };
  return mold(blend(forms, fold), [-0.95, 1.66, -0.45, 0.98, 3.2, 0.55], 0.03);
}

/* Голова в темном подшлемнике: лоб, скулы и подбородок читаются в тени шлема */
export function headShape() {
  const [x, y, z] = RIG.head;
  return mold(
    blend([
      blob([x, y + 0.05, z - 0.03], [0.158, 0.19, 0.195], 0.05),
      blob([x, y - 0.09, z + 0.03], [0.112, 0.125, 0.125], 0.07),
      bone([0, 3.0, -0.03], [0, y - 0.1, z - 0.05], 0.115, 0.098, 0.05),
      blob([x, y + 0.03, z + 0.135], [0.1, 0.03, 0.04], 0.04),
      bone([x, y + 0.01, z + 0.165], [x, y - 0.055, z + 0.185], 0.016, 0.026, 0.03),
      blob([x, y - 0.17, z + 0.115], [0.05, 0.035, 0.035], 0.04),
      carve(blob([-0.062, y - 0.005, z + 0.18], [0.034, 0.02, 0.025], 0.03)),
      carve(blob([0.062, y - 0.005, z + 0.18], [0.034, 0.02, 0.025], 0.03)),
    ]),
    [-0.24, 2.95, -0.28, 0.24, 3.66, 0.36],
    0.021,
  );
}
