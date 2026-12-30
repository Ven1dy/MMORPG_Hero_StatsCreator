/**
 * Лепка: сетка по функции расстояния f(x, y, z), меньше нуля - внутри. Стыков и швов между формами нет.
 * Пример: sculpt(blend([bone(a, b, 0.1, 0.08), blob(c, [0.1, 0.12, 0.1])]), [-1, 0, -1, 1, 2, 1], 0.02).
 */
import { T } from '../kit/three.js';

const BLOCK = 4;

/* f - из blend(), box - [x0, y0, z0, x1, y1, z1] с запасом, h - шаг сетки: 0,02 для тела, 0,01 для кисти */
export function sculpt(f, box, h = 0.02) {
  const [x0, y0, z0] = box,
    nx = Math.ceil((box[3] - x0) / h) + 1,
    ny = Math.ceil((box[4] - y0) / h) + 1,
    nz = Math.ceil((box[5] - z0) / h) + 1,
    v = new Float32Array(nx * ny * nz).fill(NaN),
    sy = nx,
    sz = nx * ny,
    ids = new Int32Array(nx * ny * nz).fill(-1),
    pos = [],
    nor = [],
    index = [],
    blocks = [];
  /* Сначала крупные кубы, потом мелкие: значения считаются только рядом с поверхностью */
  const each = (from, to, step, g, use) => {
    for (let k = from[2]; k < to[2]; k += step)
      for (let j = from[1]; j < to[1]; j += step)
        for (let i = from[0]; i < to[0]; i += step) {
          const x = x0 + (i + step / 2) * h,
            y = y0 + (j + step / 2) * h,
            z = z0 + (k + step / 2) * h,
            r = step * h * 0.87;
          if (Math.abs(g(x, y, z)) > r * 1.3 + 0.02) continue;
          const end = [Math.min(nx - 1, i + step), Math.min(ny - 1, j + step), Math.min(nz - 1, k + step)];
          use([i, j, k], end, g.local ? g.local(x, y, z, r) : g);
        }
  };
  each([0, 0, 0], [nx - 1, ny - 1, nz - 1], BLOCK * 4, f, (from, to, near) =>
    each(from, to, BLOCK, near, (a, b, g) => {
      blocks.push([...a, ...b, g]);
      for (let z = a[2]; z <= b[2]; z++)
        for (let y = a[1]; y <= b[1]; y++)
          for (let x = a[0]; x <= b[0]; x++) {
            const o = x + y * sy + z * sz;
            if (v[o] !== v[o]) v[o] = g(x0 + x * h, y0 + y * h, z0 + z * h);
          }
    }),
  );
  for (const b of blocks)
    for (let z = b[2]; z < b[5]; z++)
      for (let y = b[1]; y < b[4]; y++) for (let x = b[0]; x < b[3]; x++) vertex(x, y, z, b[6]);
  for (const b of blocks)
    for (let z = b[2]; z < b[5]; z++)
      for (let y = b[1]; y < b[4]; y++) for (let x = b[0]; x < b[3]; x++) faces(x, y, z);

  /* Точка кубика: середина пересечений его ребер, потом шаг точно на поверхность */
  function vertex(x, y, z, g) {
    const o = x + y * sy + z * sz;
    let n = 0,
      px = 0,
      py = 0,
      pz = 0,
      neg = 0;
    for (let q = 0; q < 8; q++) if (v[o + (q & 1) + (q & 2 ? sy : 0) + (q & 4 ? sz : 0)] < 0) neg++;
    if (!neg || neg === 8) return;
    for (let q = 0; q < 8; q++)
      for (const [bit, step] of [
        [1, 1],
        [2, sy],
        [4, sz],
      ]) {
        if (q & bit) continue;
        const a = v[o + (q & 1) + (q & 2 ? sy : 0) + (q & 4 ? sz : 0)],
          c = v[o + (q & 1) + (q & 2 ? sy : 0) + (q & 4 ? sz : 0) + step];
        if (a < 0 === c < 0) continue;
        const t = a / (a - c);
        px += (q & 1) + (bit === 1 ? t : 0);
        py += ((q & 2) >> 1) + (bit === 2 ? t : 0);
        pz += ((q & 4) >> 2) + (bit === 4 ? t : 0);
        n++;
      }
    const X = x0 + (x + px / n) * h,
      Y = y0 + (y + py / n) * h,
      Z = z0 + (z + pz / n) * h;
    /* Четыре точки вокруг дают и наклон, и остаток расстояния */
    const e = h * 0.4,
      p1 = g(X + e, Y - e, Z - e),
      p2 = g(X - e, Y - e, Z + e),
      p3 = g(X - e, Y + e, Z - e),
      p4 = g(X + e, Y + e, Z + e),
      a = p1 - p2 - p3 + p4,
      b = p3 + p4 - p1 - p2,
      c = p2 + p4 - p1 - p3,
      l = Math.sqrt(a * a + b * b + c * c) || 1,
      s = Math.max(-h, Math.min(h, (p1 + p2 + p3 + p4) / 4));
    ids[o] = pos.length / 3;
    pos.push(X - (a / l) * s, Y - (b / l) * s, Z - (c / l) * s);
    nor.push(a / l, b / l, c / l);
  }

  /* Квадрат на каждое ребро, где меняется знак */
  function faces(x, y, z) {
    const o = x + y * sy + z * sz,
      quad = (step, p, q, ok) => {
        if (!ok || v[o] < 0 === v[o + step] < 0) return;
        const a = ids[o - p - q],
          b = ids[o - q],
          c = ids[o],
          d = ids[o - p];
        if (a < 0 || b < 0 || c < 0 || d < 0) return;
        if (v[o] < 0) index.push(a, b, c, a, c, d);
        else index.push(a, c, b, a, d, c);
      };
    quad(1, sy, sz, y && z);
    quad(sy, sz, 1, x && z);
    quad(sz, 1, sy, x && y);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
  g.setIndex(index);
  return g;
}
