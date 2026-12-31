/**
 * Расстояния до тела: насколько точка далека от поверхности руки, ноги и туловища. По ним куски делятся между костями.
 */
import { GRIP, JOINT, TOE } from './bones.js';
import { GIRTH, LIMB } from '../model/rig.js';

export const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const J = JOINT;

/* Отрезки: начало, конец, радиус в начале и в конце */
const chain = (...x) => x;
export const ARM = {
  r: chain([J.armR, J.foreR, LIMB.shoulder, LIMB.elbow], [J.foreR, J.handR, LIMB.elbow, LIMB.wrist], [J.handR, GRIP.r, LIMB.wrist, LIMB.fist]),
  l: chain([J.armL, J.foreL, LIMB.shoulder, LIMB.elbow], [J.foreL, J.handL, LIMB.elbow, LIMB.wrist], [J.handL, GRIP.l, LIMB.wrist, LIMB.fist]),
};
export const LEG = {
  r: chain([J.legR, J.shinR, LIMB.hip, LIMB.knee], [J.shinR, J.footR, LIMB.knee, LIMB.ankle], [J.footR, TOE.r, LIMB.ankle, 0.06]),
  l: chain([J.legL, J.shinL, LIMB.hip, LIMB.knee], [J.shinL, J.footL, LIMB.knee, LIMB.ankle], [J.footL, TOE.l, LIMB.ankle, 0.06]),
};

function segment(x, y, z, [a, b, ra, rb]) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    dz = b[2] - a[2],
    t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz)));
  return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t, z - a[2] - dz * t) - ra - (rb - ra) * t;
}

/* До поверхности конечности: внутри меньше нуля */
export function limbGap(x, y, z, limb) {
  let d = 99;
  for (const s of limb) d = Math.min(d, segment(x, y, z, s));
  return d;
}

/* До поверхности туловища: сечения - эллипсы из GIRTH */
export function bodyGap(x, y, z) {
  let i = 0;
  while (i < GIRTH.length - 2 && y > GIRTH[i + 1][0]) i++;
  const [y0, w0, d0] = GIRTH[i],
    [y1, w1, d1] = GIRTH[i + 1],
    t = Math.min(1, Math.max(0, (y - y0) / (y1 - y0))),
    w = w0 + (w1 - w0) * t,
    d = d0 + (d1 - d0) * t,
    r = Math.hypot(x / w, z / d);
  return Math.hypot((r - 1) * Math.min(w, d), Math.max(0, GIRTH[0][0] - y));
}
