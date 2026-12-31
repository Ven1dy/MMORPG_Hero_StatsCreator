/**
 * Кираса воина: кольчуга, плоский нагрудник с накладкой, спина, пластины живота, горжет.
 */
import { clamp, lerp } from '../../../core/math.js';
import { vec3 } from '../../kit/math.js';
import { LIMB, RIG, SIDES } from '../rig.js';
import { backOrnament, chestOrnament } from './cuirass-decor.js';
import { hull } from './cuirass-form.js';
import { over } from './strip.js';
import { limb, surface, table, torso } from './surfaces.js';
import { dent } from './wear.js';

const bell = (v, m, w) => Math.exp(-(((v - m) / w) ** 2)),
  rise = (a, b, v) => {
    const k = clamp((v - a) / (b - a), 0, 1);
    return k * k * (3 - 2 * k);
  };

/* Верхний край нагрудника и спины: вырез у шеи и проймы */
const NECK = table([
  [0, 2.9],
  [0.2, 2.925],
  [0.42, 2.965],
  [0.6, 2.93],
  [0.8, 2.8],
  [1, 2.62],
]);
const LOW = 2.37;

/* Рельеф груди: ребро по центру, две плоские грудные пластины с уступом снизу, ложбины к бокам */
function muscles(a, y) {
  const under = 2.575 + 0.05 * bell(a, 0.75, 0.3) - 0.03 * bell(a, 0, 0.12);
  return (
    0.03 * Math.max(0, 1 - a * 7) +
    0.022 * rise(under - 0.02, under + 0.035, y) * (1 - rise(0.62, 0.9, a)) -
    0.01 * bell(a, 0.16, 0.05) * rise(2.5, 2.62, y) -
    0.007 * bell(a, 0.3 + (y - 2.4) * 0.5, 0.07) * (1 - rise(2.48, 2.58, y))
  );
}

/* Строит по нескольку пластин за шаг */
export function* buildChest(bag, { q, rich }) {
  const worn = q === 0 ? dent(4, 0.02) : () => 0,
    metal = rich ? 'trim' : 'plate';
  /* Кольчуга под латами */
  bag.plate(torso(-180, 180, () => 3.02, () => 2.02, () => 0.008), { mat: 'mail', loop: 1, nu: 32, nv: 10, thick: 0.004 });
  for (const [side] of SIDES)
    bag.plate(
      limb(RIG.shoulder[side], RIG.elbow[side], { half: 180, range: () => [-0.1, 0.98], rad: k => lerp(LIMB.shoulder, LIMB.elbow, clamp(k, 0, 1)) + 0.008 }),
      { mat: 'mail', loop: 1, nu: 18, nv: 6, thick: 0.004 },
    );
  yield;
  abdomen(bag, q, metal, worn);
  yield;
  const chest = hull(-84, 84, s => NECK(Math.abs(s))[0], s => LOW - 0.045 * Math.max(0, 1 - Math.abs(s) * 1.8) + 0.08 * Math.abs(s) ** 1.5, () => 0.012);
  bag.plate(chest, {
    lift: (s, t) => muscles(Math.abs(s), lerp(NECK(Math.abs(s))[0], LOW, t)) + 0.014 * clamp(t * 9 - 8, 0, 1) + worn(s, t),
    nu: 36,
    nv: 22,
    thick: 0.02,
    creaseS: [0],
    rim: { w: 0.015, h: 0.014, mat: metal },
  });
  yield;
  if (rich) breast(bag, chest, q);
  else bag.rivets(chest, [-0.8, -0.55, -0.3, 0.3, 0.55, 0.8].map(s => [s, 0.93]), 0.012, 'trim');
  yield;
  const back = hull(96, 264, s => NECK(Math.abs(s))[0] + 0.03 * (1 - s * s), s => LOW - 0.05 * Math.max(0, 1 - Math.abs(s) * 2) + 0.05 * Math.abs(s), () => 0.012);
  bag.plate(back, {
    lift: (s, t) => {
      const a = Math.abs(s);
      return 0.02 * bell(a, 0.42, 0.24) * bell(t, 0.36, 0.22) + 0.014 * bell(a, 0.72, 0.2) * bell(t, 0.62, 0.3) - 0.014 * bell(a, 0, 0.1) + 0.014 * clamp(t * 9 - 8, 0, 1) + worn(-s, t);
    },
    nu: 28,
    nv: 14,
    thick: 0.02,
    creaseS: [0],
    rim: { w: 0.014, h: 0.012, mat: metal },
  });
  yield;
  if (rich) backOrnament(bag, back, { q, rich });
  straps(bag);
  gorget(bag, q, metal, worn);
  yield;
  chestOrnament(bag, chest, { q, rich });
}

/* Накладка груди: край спускается от проймы к острию на ребре. У темных лат под ней лежат клинья */
function breast(bag, chest, q) {
  const dark = q === 7 || q === 8;
  if (dark)
    for (let i = 2; i >= 0; i--) {
      const low = s => 0.99 - i * 0.13 - 0.3 * Math.abs(s) ** 1.1 + 0.02 * Math.abs(Math.sin(s * 11 + i));
      const at = over(chest, [-0.86, 0.86], [s => low(s) - 0.2, low], (s, t) => 0.008 + 0.02 * t + (2 - i) * 0.006);
      bag.plate(at, { nu: 26, nv: 4, thick: 0.014, creaseS: [0], rim: { on: 'b', w: 0.01, h: 0.012 } });
    }
  const edge = s => (dark ? 0.6 : 0.7) - 0.2 * Math.abs(s) ** 0.9 - 0.05 * bell(Math.abs(s), 0.95, 0.2);
  const at = over(chest, [-0.95, 0.95], [0.03, edge], (s, t) => (dark ? 0.03 : 0.003) + 0.006 * t);
  bag.plate(at, { nu: 34, nv: 10, thick: 0.013, creaseS: [0], rim: { on: 'b', w: 0.015, h: 0.014 } });
}

/* Пластины живота: верхняя накрывает нижнюю, спереди сходятся широким углом */
function abdomen(bag, q, metal, worn) {
  for (let i = 2; i >= 0; i--) {
    const y = 2.43 - i * 0.095,
      at = hull(
        -180,
        180,
        () => y + 0.01,
        s => y - 0.105 - 0.06 * Math.max(0, 1 - Math.abs(s) * 3.2),
        (s, t) => -0.014 + 0.036 * t + (2 - i) * 0.003,
      );
    bag.plate(at, {
      loop: 1,
      nu: 44,
      nv: 5,
      thick: 0.014,
      creaseS: [0],
      lift: (s, t) => 0.012 * Math.max(0, 1 - Math.abs(s) * 9) + worn(s, t) * 0.5,
      rim: { on: 'b', w: 0.009, h: 0.009, mat: metal },
    });
  }
}

/* Ремни на боках между грудью и спиной */
function straps(bag) {
  for (const x of [-1, 1])
    for (const y of [2.6, 2.48]) {
      const at = hull(x * 90 - 15, x * 90 + 15, () => y + 0.022, () => y - 0.022, () => 0.042);
      bag.plate(at, { mat: 'strap', nu: 6, nv: 3, thick: 0.008 });
      bag.rim(hull(x * 90 - 4, x * 90 + 4, () => y + 0.03, () => y - 0.03, () => 0.05), { w: 0.006, h: 0.006 });
    }
}

/* Горжет: два яруса вокруг шеи, спереди ниже под подбородок шлема */
function gorget(bag, q, metal, worn) {
  const tier = (y0, y1, r0, r1, tilt) =>
    surface(
      (s, t) => {
        const a = s * Math.PI,
          c = Math.cos(a),
          r = lerp(r0, r1, t ** 1.3);
        return vec3(Math.sin(a) * r * 1.06, lerp(y0, y1, t) - tilt * (c + 0.4) * (1 - t * 0.5), c * (r - 0.01) + 0.015);
      },
      [0, (y0 + y1) / 2, 0],
    );
  bag.plate(tier(3.0, 2.87, 0.19, 0.3, 0.012), { loop: 1, nu: 32, nv: 5, lift: worn, rim: { on: 'b', w: 0.012, h: 0.012, mat: metal } });
  bag.plate(tier(3.1, 2.94, 0.205, 0.2, 0.045), { loop: 1, nu: 32, nv: 6, lift: (s, t) => 0.02 * (1 - t) ** 3, rim: { on: 't', w: 0.012, h: 0.012, mat: metal } });
}
