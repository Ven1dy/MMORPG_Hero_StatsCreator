/**
 * Лепка без three.js: функция расстояния f(x, y, z), меньше нуля - внутри, превращается в массивы сетки.
 * Файл работает и на странице, и в отдельном потоке worker.js.
 */
import { sample } from './sculpt-grid.js';
import { points } from './sculpt-points.js';

/* f - из blend(), box - [x0, y0, z0, x1, y1, z1] с запасом, h - шаг сетки. Ответ: массивы { pos, nor, index } */
export function mold(f, box, h = 0.02) {
  const grid = sample(f, box, h),
    { v, ids, sy, sz, blocks } = grid,
    { pos, nor } = points(grid, box, h),
    index = [];
  /* Квадрат на каждое ребро, где меняется знак. По двум другим осям сосед p и q назад */
  const quad = (o, step, p, q) => {
    const inside = v[o] < 0;
    if (inside === v[o + step] < 0) return;
    const a = ids[o - p - q],
      b = ids[o - q],
      c = ids[o],
      d = ids[o - p];
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (inside) index.push(a, b, c, a, c, d);
    else index.push(a, c, b, a, d, c);
  };
  for (const b of blocks)
    for (let z = b.k; z < b.k1; z++)
      for (let y = b.j; y < b.j1; y++)
        for (let x = b.i, o = x + y * sy + z * sz; x < b.i1; x++, o++) {
          /* Точка есть только у кубика, который пересекает поверхность, а без нее нет и квадрата */
          if (ids[o] < 0) continue;
          if (y && z) quad(o, 1, sy, sz);
          if (x && z) quad(o, sy, sz, 1);
          if (x && y) quad(o, sz, 1, sy);
        }
  return { pos, nor, index: pos.length < 65536 * 3 ? Uint16Array.from(index) : Uint32Array.from(index) };
}
