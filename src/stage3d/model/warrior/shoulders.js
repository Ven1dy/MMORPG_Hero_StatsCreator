/**
 * Наплечники воина: малая чаша у сустава, три пластины по плечу внахлест, накладка из перьев, медальон у груди.
 */
import { lerp } from '../../../core/math.js';
import { T } from '../../kit/three.js';
import { LIMB, RIG } from '../rig.js';
import { disc, lionAt, star } from './emblems.js';
import { furCollar } from './fur.js';
import { shoulderDecor } from './shoulder-decor.js';
import { over, place } from './strip.js';
import { arch, limb } from './surfaces.js';
import { dent, ragged } from './wear.js';

const SIZE = [0.94, 0.95, 0.97, 0.99, 1.02, 1.04, 1.06, 1.08, 1.08, 1.1, 1.12];

/* Чаша левого плеча. k - размер относительно сустава */
export function dome(k) {
  const X = 0.44,
    Y = 2.84,
    pts = [
      [0.3, 3.0],
      [0.36, 3.055],
      [0.47, 3.075],
      [0.585, 3.02],
      [0.665, 2.9],
      [0.7, 2.77],
    ].map(([x, y]) => [X + (x - X) * (x > X ? k : 1), Y + (y - Y) * k, 0]);
  return arch(pts, { half: t => (0.17 + 0.05 * Math.sin(Math.min(1, t * 1.5) * 1.9)) * k, sag: t => 0.12 + 0.1 * Math.sin(t * 2.6), box: 0.82 });
}

/* Отгиб краев наружу */
const flare = (s, t) => 0.02 * Math.max(0, 1 - t * 8) + 0.024 * Math.max(0, t * 7 - 6) + 0.014 * Math.max(0, Math.abs(s) * 7 - 6);

/* Строит по нескольку пластин за шаг */
export function* buildShoulders(bag, { q, rich }) {
  const one = function* (seed, k) {
    const at = dome(k),
      worn = q === 0 ? dent(seed, 0.016) : null,
      low = q ? s => 1 - 0.08 * s * s : s => 0.98 - 0.22 * ragged(seed, 1)(s),
      base = (s, t) => at(s, t * low(s));
    base.sign = at.sign;
    lames(bag, q, rich, k, worn);
    yield;
    bag.plate(base, {
      lift: (s, t) => flare(s, t) + (worn ? worn(s, t) : 0) + 0.012 * Math.max(0, 1 - Math.abs(s) * 5),
      nu: 22,
      nv: 13,
      thick: 0.018,
      creaseS: [0],
      rim: q ? { w: 0.015, h: 0.014, mat: rich ? 'trim' : 'plate' } : null,
    });
    if (rich < 2) bag.rivets(base, [-0.78, -0.45, 0.45, 0.78].map(s => [s, 0.9]), 0.012, 'trim');
    if (rich === 1) ridge(bag, base);
    yield;
    if (rich > 1) (q === 7 || q === 8 ? scales : plumage)(bag, base);
    if (rich > 1) medal(bag, base, q);
    yield;
  };
  yield* one(3, SIZE[q]);
  yield* bag.withinSteps(new T.Matrix4().makeScale(-1, 1, 1), () => one(8, q ? SIZE[q] : 0.8));
  if (q > 3) yield* furCollar(bag, { long: q === 7 ? 1.25 : 1 });
  shoulderDecor(bag, { q });
}

/* Гребень по верху простой чаши */
function ridge(bag, at) {
  const o = over(at, [-0.62, 0.62], [0.1, s => 0.72 + 0.12 * (1 - Math.abs(s))], (s, t) => 0.003 + 0.008 * t);
  bag.plate(o, { nu: 14, nv: 8, thick: 0.013, creaseS: [0], rim: { w: 0.012, h: 0.011 } });
}

/* Золотые перья внахлест от шеи наружу */
function plumage(bag, at) {
  const rows = 3;
  for (let j = rows - 1; j >= 0; j--) {
    const n = 8 + (j % 2);
    for (let i = 0; i < n; i++) {
      const s = -0.86 + (1.72 * i) / (n - 1),
        a = 0.05 + j * 0.2,
        l = 0.33 + 0.05 * Math.abs(s),
        w = 0.0245 * (1 + j * 0.06);
      bag.line(at, [0, 0.25, 0.5, 0.75, 0.92, 1].map(k => [s * (0.86 + 0.16 * k), Math.min(0.99, a + l * k)]), {
        lift: 0.002 + (rows - j) * 0.01,
        w: k => w * Math.min(1, 0.7 + k) * Math.sqrt(1 - k ** 7) + 0.0006,
        h: k => 0.024 * (1 - k * 0.4),
      });
    }
  }
}

/* Темные латы: три чешуи внахлест с зубчатым краем */
function scales(bag, at) {
  for (let j = 2; j >= 0; j--) {
    const edge = s => 0.34 + j * 0.25 - 0.1 * Math.abs(s) - 0.1 * Math.abs(((s * 2.5 + 10.5 + j * 0.5) % 1) - 0.5) * 2,
      o = over(at, [-0.9 + j * 0.03, 0.9 - j * 0.03], [s => Math.max(0.03, edge(s) - 0.36), edge], (s, t) => 0.002 + (2 - j) * 0.012 + 0.03 * t * t);
    bag.plate(o, { nu: 26, nv: 5, thick: 0.013, creaseS: [0], rim: { on: 'b', w: 0.011, h: 0.012 } });
  }
}

/* Круглый медальон на переднем крае чаши */
function medal(bag, at, q) {
  const m = place(at, 0.9, 0.24, { lift: 0.03 });
  if (q === 7 || q === 8) return void star(bag, m, 0.075, 0.36);
  disc(bag, m, 0.066);
  lionAt(bag, m.clone().multiply(new T.Matrix4().makeTranslation(0, 0, 0.008)), 0.058);
}

/* Пластины вниз по плечу: верхняя накрывает нижнюю, край отогнут */
function lames(bag, q, rich, k, worn) {
  for (let i = 2; i >= 0; i--) {
    const k0 = 0.14 + i * 0.15,
      at = limb(RIG.shoulder.l, RIG.elbow.l, {
        mid: 74,
        half: 112 - i * 8,
        range: s => [k0 + 0.02 * s * s, k0 + 0.225 - 0.05 * s * s + 0.03 * Math.max(0, 1 - Math.abs(s) * 3)],
        rad: (v, d, s, t) => (lerp(LIMB.shoulder, LIMB.elbow, v) + 0.034 + 0.03 * t * t) * (0.8 + k * 0.2),
      });
    bag.plate(at, { lift: worn, nu: 16, nv: 5, thick: 0.014, creaseS: [0], rim: { on: 'rbl', w: 0.012, h: 0.011, mat: rich ? 'trim' : 'plate' } });
    if (!rich) bag.rivets(at, [-0.8, 0.8].map(s => [s, 0.7]), 0.01);
  }
}
