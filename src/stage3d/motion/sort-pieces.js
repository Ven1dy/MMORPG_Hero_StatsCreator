/**
 * Какой части тела принадлежит кусок сетки и гнется ли он. Жесткий кусок получает одни веса на все вершины,
 * поэтому пластина, книга и колчан не искривляются.
 */
import { B } from './bones.js';
import { ARM, LEG, bodyGap, limbGap, smooth } from './limbs.js';
import { SIDE, cape, cloak, skirt, sleeve, suit, torso, trouser } from './weights.js';

/* Среднее расстояние куска до конечности или тела по нескольким вершинам */
function mean(points, gap) {
  let s = 0;
  for (const p of points) s += Math.max(-0.02, gap(...p));
  return s / points.length;
}

/* Наплечник. low - доля плечевой кости: нижние пластины идут за рукой сильнее верхних */
const pad = (s, low) => add => {
  add(SIDE[s].pad, 1 - low);
  add(SIDE[s].arm, low);
};
const bone = i => add => add(i, 1);

/* piece - из findPieces, points - до 40 его вершин, kind - body, armor, cloak или pack, hard - металл.
   Возвращает { fn, rigid }: fn(add, x, y, z) складывает веса */
export function sortPiece(piece, points, kind, hard) {
  const { lo, hi, mid, size } = piece,
    [x, y, z] = mid,
    s = x < 0 ? 'r' : 'l',
    oneSide = lo[0] > 0.02 || hi[0] < -0.02,
    small = size < 0.24 || (hard && size < 0.62);
  if (kind === 'cloak') return { fn: cloak, rigid: false };
  if (kind === 'pack') {
    if (y < 2.35 && z < -0.25) return { fn: cloak, rigid: true };
    return size < 1 && z < -0.25 ? { fn: bone(B.chest), rigid: true } : { fn: torso, rigid: small };
  }
  /* Нагрудник и рубаха с рукавами */
  if (lo[0] < -0.62 && hi[0] > 0.62 && lo[1] < 1.9 && hi[1] > 2.9) return { fn: suit, rigid: false };
  if (y > 3.13 || (lo[1] > 2.93 && hi[1] > 3.22)) return hard || small ? { fn: bone(B.head), rigid: true } : { fn: torso, rigid: false };
  if (oneSide && y > 1.55) {
    const arm = mean(points, (...p) => limbGap(...p, ARM[s])),
      body = mean(points, bodyGap);
    /* Рукав до локтя выглядит как наплечник, но начинается ниже и прилегает к руке */
    const tube = lo[1] < 2.48 && size > 0.3 && arm < 0.1;
    if (y > 2.56 && !tube && Math.abs(x) > 0.3 && (hard || small || size < 0.55)) return { fn: pad(s, arm < 0.12 ? smooth(2.84, 2.54, y) : 0), rigid: true };
    if (arm < body * 0.75 && Math.abs(x) > 0.34) return { fn: (add, a, b, c) => sleeve(add, a, b, c, s), rigid: small };
  }
  if (y > 2.5) return Math.abs(hi[0]) > 0.46 || Math.abs(lo[0]) > 0.46 ? { fn: cape, rigid: small } : { fn: torso, rigid: hard || small };
  if (y < 2.0 && lo[1] < 1.93) {
    const leg = mean(points, (...p) => limbGap(...p, LEG[p[0] < 0 ? 'r' : 'l']));
    /* Сапог, поножи и наколенник: одна нога, не выше колена. Остальное ниже пояса - юбка */
    if (oneSide && hi[1] < 1.4 && leg < (hi[1] < 0.75 ? 0.24 : 0.15)) return { fn: trouser, rigid: small };
    if (leg < 0.075 && !(lo[1] > 1.2 && !oneSide)) return { fn: trouser, rigid: small };
    return { fn: skirt, rigid: size < 0.24 || (hard && size < 0.5 && oneSide) };
  }
  return { fn: torso, rigid: small };
}
