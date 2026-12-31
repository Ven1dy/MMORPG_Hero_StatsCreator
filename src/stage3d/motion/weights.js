/**
 * Веса вершин: какие кости и насколько двигают точку. Каждая функция описывает одну часть тела и складывает веса в набор.
 */
import { B, JOINT } from './bones.js';
import { ARM, bodyGap, limbGap, smooth } from './limbs.js';

const V = (a, b) => {
  const v = b.map((x, i) => x - a[i]),
    l = Math.hypot(...v);
  return v.map(x => x / l);
};

/* Плоскость сустава: точка и направление вдоль конечности, среднее между двумя костями */
const bend = (a, j, c) => {
  const p = V(a, j),
    q = V(j, c);
  return { at: j, n: V([0, 0, 0], p.map((x, i) => x + q[i])) };
};
const past = (x, y, z, { at, n }) => (x - at[0]) * n[0] + (y - at[1]) * n[1] + (z - at[2]) * n[2];

const J = JOINT,
  side = s => {
    const S = s.toUpperCase(),
      k = s === 'r' ? -1 : 1;
    return {
      arm: B['arm' + S],
      fore: B['fore' + S],
      hand: B['hand' + S],
      pad: B['pad' + S],
      leg: B['leg' + S],
      shin: B['shin' + S],
      foot: B['foot' + S],
      shoulder: { at: J['arm' + S], n: V([0, 0, 0], [k * 0.85, -0.53, 0]) },
      elbow: bend(J['arm' + S], J['fore' + S], J['hand' + S]),
      wrist: { at: J['hand' + S], n: V(J['fore' + S], J['hand' + S]) },
      knee: bend(J['leg' + S], J['shin' + S], J['foot' + S]),
      ankle: { at: J['foot' + S], n: [0, -0.8, 0.6] },
      limb: ARM[s],
    };
  };
export const SIDE = { r: side('r'), l: side('l') };

/* Туловище от таза до макушки. k - доля этой части в точке */
export function torso(add, x, y, z, k = 1) {
  const s = smooth(1.94, 2.14, y),
    c = smooth(2.2, 2.52, y),
    n = smooth(2.95, 3.07, y),
    h = smooth(3.06, 3.2, y);
  add(B.hips, k * (1 - s));
  add(B.spine, k * s * (1 - c));
  add(B.chest, k * c * (1 - n));
  add(B.neck, k * n * (1 - h));
  add(B.head, k * h);
}

/* Рука ниже плечевого сустава */
function armOnly(add, x, y, z, k, o) {
  const f = smooth(-0.1, 0.1, past(x, y, z, o.elbow)),
    h = smooth(-0.09, 0.05, past(x, y, z, o.wrist)) * smooth(0.02, 0.12, past(x, y, z, o.elbow));
  add(o.arm, k * (1 - f));
  add(o.fore, k * f * (1 - h));
  add(o.hand, k * f * h);
}

/* Рукав или рука отдельным куском: у плеча переходит в грудь. Близость к туловищу здесь не важна,
   иначе широкий рукав мага прирастает к поясу */
export function sleeve(add, x, y, z, s) {
  const o = SIDE[s],
    a = smooth(-0.15, 0.08, past(x, y, z, o.shoulder));
  add(B.chest, 1 - a);
  armOnly(add, x, y, z, a, o);
}

/* Одежда целиком: туловище вместе с руками */
export function suit(add, x, y, z) {
  const o = SIDE[x < 0 ? 'r' : 'l'],
    near = bodyGap(x, y, z) - limbGap(x, y, z, o.limb),
    a = smooth(-0.13, 0.09, past(x, y, z, o.shoulder)) * smooth(-0.09, 0.05, near);
  torso(add, x, y, z, 1 - a);
  armOnly(add, x, y, z, a, o);
}

/* Накидка на плечах: края едут за наплечниками */
export function cape(add, x, y, z) {
  const p = smooth(0.34, 0.7, Math.abs(x)) * 0.85 * (1 - smooth(2.98, 3.08, y));
  add(SIDE[x < 0 ? 'r' : 'l'].pad, p);
  torso(add, x, y, z, 1 - p);
}

/* Штанина или сапог */
export function trouser(add, x, y, z) {
  const l = smooth(-0.07, 0.07, x) * smooth(1.55, 1.75, y) + (x > 0 ? 1 : 0) * (1 - smooth(1.55, 1.75, y)),
    top = smooth(1.66, 1.96, y + Math.abs(x) * 0.25);
  add(B.hips, top);
  for (const [o, k] of [
    [SIDE.r, 1 - l],
    [SIDE.l, l],
  ]) {
    const s = smooth(-0.12, 0.12, past(x, y, z, o.knee)),
      f = smooth(-0.1, 0.08, past(x, y, z, o.ankle));
    add(o.leg, k * (1 - top) * (1 - s));
    add(o.shin, k * (1 - top) * s * (1 - f));
    add(o.foot, k * (1 - top) * s * f);
  }
}

/* Юбка и полы: сверху держатся за таз, ниже идут за бедрами. Спереди ткань поднимается вместе с коленом,
   сзади у подола ее толкает голень */
export function skirt(add, x, y, z) {
  const l = smooth(-0.44, 0.44, x),
    t = smooth(1.99, 1.36 + 0.24 * smooth(-0.1, 0.2, z), y) * 0.95,
    back = smooth(1.15, 0.45, y) * smooth(0.12, -0.25, z) * 0.6;
  add(B.hips, 1 - t);
  for (const [o, k] of [
    [SIDE.r, 1 - l],
    [SIDE.l, l],
  ]) {
    add(o.leg, k * t * (1 - back));
    add(o.shin, k * t * back);
  }
}

/* Плащ: ворот на груди, полотно на двух своих костях */
export function cloak(add, x, y) {
  const c = smooth(2.62, 2.9, y),
    low = smooth(2.0, 1.4, y);
  add(B.chest, c);
  add(B.cloakTop, (1 - c) * (1 - low));
  add(B.cloakLow, (1 - c) * low);
}
