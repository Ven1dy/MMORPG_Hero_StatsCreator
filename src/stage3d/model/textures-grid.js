/**
 * Шум и ячейки сразу во всех точках текстуры: узлы и веса считаются один раз на строку и столбец.
 */
import { SIZE, seeded } from './textures-noise.js';

/* Узлы и веса шума вдоль оси: для каждой точки текстуры ближний узел, следующий и доля */
function axis(n) {
  const from = new Uint16Array(SIZE),
    to = new Uint16Array(SIZE),
    part = new Float64Array(SIZE);
  for (let i = 0; i < SIZE; i++) {
    const x = (i / SIZE) * n,
      t = x - (x | 0);
    from[i] = x | 0;
    to[i] = (from[i] + 1) % n;
    part[i] = t * t * (3 - 2 * t);
  }
  return { from, to, part };
}

/* Шум noise() сразу во всех точках текстуры, прибавленный к out с весом k */
export function noiseGrid(nx, ny, seed, k = 1, out = new Float64Array(SIZE * SIZE)) {
  const g = Float32Array.from({ length: nx * ny }, seeded(seed)),
    { from, to, part } = axis(nx),
    Y = axis(ny),
    row = new Float64Array(nx);
  for (let y = 0, i = 0; y < SIZE; y++) {
    const b = Y.part[y],
      j = Y.from[y] * nx,
      l = Y.to[y] * nx;
    for (let n = 0; n < nx; n++) row[n] = (g[n + j] * (1 - b) + g[n + l] * b) * k;
    for (let x = 0; x < SIZE; x++, i++) out[i] += row[from[x]] * (1 - part[x]) + row[to[x]] * part[x];
  }
  return out;
}

/* Несколько октав шума во всех точках, итог от 0 до 1 */
export function cloudGrid(n, octaves, seed) {
  const out = new Float64Array(SIZE * SIZE),
    sum = 2 - 2 ** (1 - octaves);
  for (let k = 0; k < octaves; k++) noiseGrid(n << k, n << k, seed + k * 17, 1 / 2 ** k, out);
  return out.map(x => x / sum);
}

/* Ячейки во всех точках: near - расстояние до ближнего центра, next - до второго, в долях ячейки */
export function cellGrid(n, seed) {
  const p = Float32Array.from({ length: n * n * 2 }, seeded(seed)),
    near = new Float64Array(SIZE * SIZE),
    next = new Float64Array(SIZE * SIZE),
    around = new Float64Array(18);
  for (let q = 0, o = 0; q < SIZE; q++) {
    const y = (q / SIZE) * n,
      j = y | 0;
    for (let w = 0, cell = -1; w < SIZE; w++, o++) {
      const x = (w / SIZE) * n;
      /* Девять центров вокруг меняются только на границе ячейки */
      if (cell !== (x | 0)) {
        cell = x | 0;
        for (let m = 0; m < 9; m++) {
          const i = cell + (m % 3) - 1,
            l = j + ((m / 3) | 0) - 1,
            k = (((i + n) % n) + ((l + n) % n) * n) * 2;
          around[m * 2] = i + p[k];
          around[m * 2 + 1] = l + p[k + 1];
        }
      }
      let a = 81,
        b = 81;
      for (let m = 0; m < 18; m += 2) {
        const e = around[m] - x,
          f = around[m + 1] - y,
          d = e * e + f * f;
        if (d < a) ((b = a), (a = d));
        else if (d < b) b = d;
      }
      near[o] = Math.sqrt(a);
      next[o] = Math.sqrt(b);
    }
  }
  return { near, next };
}
