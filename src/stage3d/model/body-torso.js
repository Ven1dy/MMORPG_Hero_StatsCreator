/**
 * Поддоспешное тело: торс с руками до запястий, штаны, сапоги-основа и голова под шлем.
 * Формы вылеплены по rig.js и не выходят за GIRTH и LIMB больше чем на 0,02.
 */
import { GIRTH, LIMB, RIG, SIDES } from './rig.js';
import { sculpt } from './sculpt.js';
import { blend, blob, bone, carve, chain, loft } from './sculpt-forms.js';

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

const shift = (a, x, y, z) => [a[0] + x, a[1] + y, a[2] + z];

/* Складка гаснет с расстоянием от сустава p */
const near = (p, r, x, y, z) => Math.exp(-((x - p[0]) ** 2 + (y - p[1]) ** 2 + (z - p[2]) ** 2) / (r * r));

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
  const fold = (x, y, z) => {
    let a = 0;
    for (const [s] of SIDES) {
      const e = RIG.elbow[s];
      a += near(e, 0.2, x, y, z) * Math.sin(y * 62 + x * 24 + Math.sin(z * 19) * 1.6);
      a += near(RIG.shoulder[s], 0.17, x, y + 0.13, z) * 0.6 * Math.sin(y * 38 - Math.abs(x) * 40 + z * 12);
      a += near(RIG.wrist[s], 0.12, x, y, z) * 0.6 * Math.sin((y - z) * 60);
    }
    a += Math.exp(-(((y - 2.13) / 0.14) ** 2)) * 0.9 * Math.sin(y * 55 + Math.sin(x * 9 + z * 5) * 2.2);
    return a * 0.0085;
  };
  return sculpt(blend(forms, fold), [-0.95, 1.66, -0.45, 0.98, 3.2, 0.55], 0.03);
}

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
  const fold = (x, y, z) => {
    const [s] = SIDES[x < 0 ? 0 : 1],
      n = RIG.knee[s],
      h = RIG.hip[s],
      back = z < 0.06 ? 1.2 : 0.55;
    return (
      0.009 *
      (near(n, 0.22, x, y, z) * back * Math.sin(y * 44 + Math.sin(x * 21 + z * 14) * 2.4) +
        near([h[0] * 0.5, 1.66, 0.1], 0.2, x, y, z) * Math.sin(y * 34 + Math.abs(x) * 44) +
        Math.exp(-(((y - 0.55) / 0.16) ** 2)) * 0.55 * Math.sin(y * 40 + Math.sin(x * 18 + z * 11) * 2.2))
    );
  };
  return sculpt(blend(forms, fold), [-0.62, 0.12, -0.42, 0.66, 2.08, 0.4], 0.034);
}

/* Сапог-основа: голенище, подъем, носок и каблук; подошва плоская */
export function bootShape(s) {
  const a = RIG.ankle[s],
    t = RIG.toe[s],
    n = RIG.knee[s],
    dx = t[0] - a[0],
    dz = t[2] - a[2],
    on = (k, y) => [a[0] + dx * k, y, a[2] + dz * k],
    cuff = mix(a, n, 0.42);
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
      (x, y, z) => near(a, 0.13, x, y, z) * 0.007 * Math.sin(y * 62 - z * 30),
    ),
    flat = (x, y, z) => Math.max(f(x, y, z), 0.012 - y, y - cuff[1] - 0.03);
  return sculpt(flat, [a[0] - 0.3, -0.03, a[2] - 0.25, a[0] + 0.4, cuff[1] + 0.09, a[2] + 0.55], 0.023);
}

/* Голова в темном подшлемнике: лоб, скулы и подбородок читаются в тени шлема */
export function headShape() {
  const [x, y, z] = RIG.head;
  return sculpt(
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
