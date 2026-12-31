/**
 * Перепонки боссов: полотно по функции и парус из шипов с натянутой между ними кожей.
 */
import { smoothCurve } from '../kit/shapes.js';
import { paint, raw } from '../beasts/pet-mesh.js';
import { horn } from './details.js';

/* Полотно: at(u, v) - точка, n и m - дробность, shade(u, v) - цвет, flip - сторона лицом наружу */
export function sheet(at, n, m, shade, flip, skin = [0.8, 0, 0.35, 2]) {
  const pos = [],
    ix = [],
    key = [];
  for (let a = 0; a <= n; a++)
    for (let b = 0; b <= m; b++) {
      pos.push(...at(a / n, b / m));
      key.push([a / n, b / m]);
      if (a < n && b < m) {
        const o = a * (m + 1) + b;
        ix.push(o, o + 1, o + m + 1, o + 1, o + m + 2, o + m + 1);
      }
    }
  if (flip) ix.reverse();
  let i = 0;
  return paint(raw(pos, ix), () => shade(...key[i++]), skin);
}

/* Парус: rays - шипы из трех точек [основание, середина, конец], r - толщина шипа, sag - вырез края между шипами,
   shade(u, v, i) - цвет: u - от основания к краю, v - между шипами i и i + 1 */
export function sail(rays, r, shade, { sag = 0.3, from, to, n = 6, m = 5 } = {}) {
  const c = rays.map(q => smoothCurve(q));
  return [
    rays.map((q, i) => horn(q, typeof r === 'function' ? r(i) : r, { rings: 0, from, to, n: 7 })),
    c.slice(1).map((b, i) =>
      sheet(
        (h, v) => {
          const u = h * (0.94 - sag * Math.sin(Math.PI * v));
          return c[i].getPoint(u).lerp(b.getPoint(u), v).toArray();
        },
        n,
        m,
        (u, v) => shade(u, v, i),
        false,
      ),
    ),
  ];
}
