/**
 * Пластина с толщиной и фаской, изогнутая по разметке, с кантом по краю и прожилками листа.
 */
import { addMesh } from '../../kit/shapes.js';
import { step } from './curves.js';
import { spot, trace } from './maps.js';
import { cordProfile, outward, rimProfile, rowsGeometry, sweep, veinProfile } from './mesh.js';

/* Столбцы сетки: сгущены у фаски и у осевого ребра, поэтому грани читаются четко */
const WIDE = [-1, -0.86, -0.77, -0.4, -0.05, 0.05, 0.4, 0.77, 0.86, 1],
  SLIM = [-1, -0.8, -0.05, 0.05, 0.8, 1],
  BACK = [0, -1];

/* Контур листа: половина ширины w, где самое широкое место (0..1), острота концов */
export const leafWidth = (w, wide = 0.35, base = 0.5, sharp = 1.1) => t =>
  t < wide
    ? w * (base + (1 - base) * Math.sin(((t / wide) * Math.PI) / 2))
    : w * Math.max(0, 1 - ((t - wide) / (1 - wide)) ** (1 + sharp)) ** 0.9;

/* map - разметка, y0..y1 - концы, half(t) - половина ширины, mid(t) - сдвиг оси,
   th - толщина, ridge - высота осевого ребра, rise(s, t) - свой рельеф.
   free - лист виден и сзади, slim - узкий: хватает редкой сетки */
export function plateGeometry(map, { y0, y1, half, mid = () => 0, th = 0.014, ridge = 0, rise, ny = 8, h = 0, free, slim }) {
  const rows = [],
    c = [mid(0.5), (y0 + y1) / 2],
    out = map(...c, h + 0.02).clone().sub(map(...c, h));
  for (let i = 0; i <= ny; i++) {
    const t = i / ny,
      y = y0 + (y1 - y0) * t,
      w = Math.max(half(t), 1e-4),
      end = Math.min(step(0, 0.05, t), step(1, 0.93, t)),
      up = s => (ridge * (1 - Math.abs(s)) + (rise ? rise(s, t) : 0)) * end * step(1, 0.8, Math.abs(s)),
      at = (s, k) => map(mid(t) + s * w, y, h + k);
    rows.push([
      ...(slim ? SLIM : WIDE).map(s => at(s, up(s) + th * end * step(1, 0.86, Math.abs(s)))),
      ...(free ? BACK.map(s => at(s, up(s) - 0.003)) : []),
    ]);
  }
  return outward(rowsGeometry(rows), () => out);
}

/* Кант по краю пластины. ends: какие края обвести - 'all', 'sides' */
export function rimGeometry(map, o, w = 0.009, high = w * 0.9) {
  const { y0, y1, half, mid = () => 0, th = 0.014, h = 0, ny = 8 } = o,
    line = [],
    at = (t, s) => spot(map, mid(t) + s * Math.max(half(t), 1e-4) * 0.985, y0 + (y1 - y0) * t, h + th * 0.45);
  const n = ny;
  for (let i = 0; i <= n; i++) line.push(at(i / n, -1));
  const top = half(1) > 0.02;
  if (top) for (let k = 1; k < 4; k++) line.push(at(1, -1 + k / 2));
  for (let i = top ? n : n - 1; i >= 0; i--) line.push(at(i / n, 1));
  const closed = half(0) > 0.02;
  if (closed) for (let k = 1; k < 4; k++) line.push(at(0, 1 - k / 2));
  return sweep(line, o.free ? cordProfile(w, high, 4) : rimProfile(w, high), { closed });
}

/* Прожилки: стебель и n пар боковых жилок */
export function veins(map, o, n = 4, w = 0.005) {
  const { y0, y1, half, mid = () => 0, th = 0.014, ridge = 0, h = 0 } = o,
    y = t => y0 + (y1 - y0) * t,
    top = h + th + ridge * 0.9,
    out = [sweep(trace(map, [0.06, 0.35, 0.65, 0.92].map(t => [mid(t), y(t)]), top, 6), veinProfile(w), { size: t => 1.3 - t })];
  for (let i = 0; i < n; i++)
    for (const s of [-1, 1]) {
      const a = 0.12 + (i / n) * 0.62,
        b = a + 0.15;
      out.push(
        sweep(
          trace(map, [[mid(a), y(a)], [mid(a) + s * half(a) * 0.4, y(a + 0.05)], [mid(b) + s * half(b) * 0.74, y(b)]], h + th + ridge * 0.45, 3),
          veinProfile(w * 0.8, w * 0.8 + ridge * 0.3),
          { size: t => 1.1 - t * 0.8 },
        ),
      );
    }
  return out;
}

/* Готовая пластина: лицо, кант и прожилки в группу to. m - материалы, rim - ширина канта, vein - число пар */
export function addPlate(to, map, o, m, { rim = 0.009, vein = 0 } = {}) {
  const x = addMesh(plateGeometry(map, o), m.face, to);
  if (rim) addMesh(rimGeometry(map, o, rim), m.trim, to);
  if (vein) for (const g of veins(map, o, vein)) addMesh(g, m.vein || m.trim, to);
  return x;
}
