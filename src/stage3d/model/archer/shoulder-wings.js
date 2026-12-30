/**
 * Крылья над наплечниками: у каждого качества с 7 по 10 свой силуэт, у 4-6 несколько перьев.
 */
import { plume } from './details.js';
import { aim, leaf } from './maps.js';
import { addPlate, leafWidth } from './plate.js';

/* Перо-клинок: угол подъема up (0 вбок, 1.57 вверх), длина l, ширина w, изгиб curl, вынос назад z */
function blade(to, m, side, k, { up, l, w, curl, z = 0, x = 0.4, y = 3.06, face, vein = 0, wide = 0.3 }) {
  const c = Math.cos(up),
    s = Math.sin(up),
    map = leaf(aim([side * x, y, -0.03 + z], [side * c, s, -0.28], [-side * s * 0.55, c * 0.55, 1], k), 2, curl);
  addPlate(to, map, { y0: 0, y1: l, half: leafWidth(w, wide, 0.55, 0.45), th: 0.014, ridge: 0.026, free: true, slim: true }, face ? { ...m, face } : m, { rim: 0.0085, vein });
}

const feather = (to, m, side, k, { up, l, w = 0.05, z = -0.05, bend = 0.1 }) =>
  plume(to, aim([side * 0.4, 3.07, z], [side * Math.cos(up), Math.sin(up), -0.35], [0, 0.2, 1], k), w, l, -bend, m.feather);

const LOOKS = {
  /* 7: рваные шипы ворона, острые и крутые */
  7(to, m, s, k) {
    [[1.3, 0.42, 0.055], [0.95, 0.52, 0.06], [0.58, 0.46, 0.055], [0.25, 0.32, 0.045]].forEach(([up, l, w], i) => blade(to, m, s, k, { up, l, w, curl: -0.9, z: -i * 0.018, wide: 0.16 }));
  },
  /* 8: два длинных плавника назад и вверх, между ними светящиеся перья */
  8(to, m, s, k) {
    blade(to, m, s, k, { up: 1.12, l: 0.66, w: 0.095, curl: 1.1, vein: 5 });
    blade(to, m, s, k, { up: 0.42, l: 0.54, w: 0.085, curl: 1.2, z: 0.02, vein: 4 });
    [0.62, 0.8, 0.98].forEach((up, i) => feather(to, m, s, k, { up, l: 0.62 - i * 0.03 }));
  },
  /* 9: распахнутое крыло из шести перьев и ряд коротких кроющих */
  9(to, m, s, k) {
    for (let i = 0; i < 6; i++) blade(to, m, s, k, { up: 1.38 - i * 0.26, l: 0.74 - i * 0.065, w: 0.068, curl: 0.7, z: -i * 0.014, wide: 0.5 });
    for (let i = 0; i < 4; i++) blade(to, m, s, k, { up: 1.2 - i * 0.32, l: 0.36 - i * 0.02, w: 0.062, curl: 0.9, z: 0.045 - i * 0.012, wide: 0.45, vein: 2 });
  },
  /* 10: двойной веер, верхние листья загнуты внутрь, под ними длинные перья света */
  10(to, m, s, k) {
    for (let i = 0; i < 4; i++) blade(to, m, s, k, { up: 1.5 - i * 0.3, l: 0.9 - i * 0.1, w: 0.088, curl: 1.3 - i * 0.2, z: -i * 0.016, wide: 0.36, vein: 5 });
    for (let i = 0; i < 6; i++) feather(to, m, s, k, { up: 1.4 - i * 0.27, l: 0.98 - i * 0.07, w: 0.06, z: -0.1 });
    blade(to, m, s, k, { up: -0.1, l: 0.46, w: 0.08, curl: -1.5, z: 0.04, vein: 3 });
  },
};

export function addWings(to, m, side, k) {
  if (LOOKS[m.q]) return LOOKS[m.q](to, m, side, k);
  if (side < 0 && m.q < 6) return;
  for (let i = 0; i < m.q - 2; i++) feather(to, m, side, k, { up: 1.05 - i * 0.24, l: 0.36 + (i % 2) * 0.06, w: 0.045 });
}
