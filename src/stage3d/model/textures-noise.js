/**
 * Поля высот для текстур доспеха: шум, ячейки и линии на квадрате, который повторяется без шва.
 */
import { clamp } from '../../core/math.js';

/* Сторона текстуры в точках */
export const SIZE = 256;

/* Случайные числа с зерном: текстуры одинаковы при каждой загрузке */
export const seeded = s => () => {
  s = (s * 1664525 + 1013904223) >>> 0;
  return s / 4294967296;
};

/* Поле высот: f(u, v) от 0 до 1 по обеим осям */
export function field(f) {
  const a = new Float32Array(SIZE * SIZE);
  for (let y = 0, i = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++, i++) a[i] = f(x / SIZE, y / SIZE);
  return a;
}

/* Плавный шум с nx на ny узлов */
export function noise(nx, ny, seed) {
  const r = seeded(seed),
    g = Float32Array.from({ length: nx * ny }, r),
    e = t => t * t * (3 - 2 * t);
  return (u, v) => {
    const x = (u - Math.floor(u)) * nx,
      y = (v - Math.floor(v)) * ny,
      i = x | 0,
      j = y | 0,
      a = e(x - i),
      b = e(y - j),
      i2 = (i + 1) % nx,
      j2 = ((j + 1) % ny) * nx,
      j1 = (j % ny) * nx;
    return (g[(i % nx) + j1] * (1 - a) + g[i2 + j1] * a) * (1 - b) + (g[(i % nx) + j2] * (1 - a) + g[i2 + j2] * a) * b;
  };
}

/* Несколько октав шума, итог от 0 до 1 */
export function cloud(n, octaves, seed) {
  const f = Array.from({ length: octaves }, (_, k) => noise(n << k, n << k, seed + k * 17)),
    sum = 2 - 2 ** (1 - octaves);
  return (u, v) => f.reduce((s, g, k) => s + g(u, v) / 2 ** k, 0) / sum;
}

/* Ячейки: [расстояние до ближнего центра, до второго], в долях ячейки */
export function cells(n, seed) {
  const r = seeded(seed),
    p = Float32Array.from({ length: n * n * 2 }, r),
    out = [0, 0];
  return (u, v) => {
    const x = u * n,
      y = v * n,
      i = Math.floor(x),
      j = Math.floor(y);
    let a = 9,
      b = 9;
    for (let dy = -1; dy < 2; dy++)
      for (let dx = -1; dx < 2; dx++) {
        const k = (((i + dx + n) % n) + ((j + dy + n) % n) * n) * 2,
          d = Math.hypot(i + dx + p[k] - x, j + dy + p[k + 1] - y);
        if (d < a) ((b = a), (a = d));
        else if (d < b) b = d;
      }
    out[0] = a;
    out[1] = b;
    return out;
  };
}

/* Рисунок белым по черному на холсте: f(ctx, сторона). Рисуется девять раз, поэтому край сходится */
export function drawn(f, blur = 1) {
  const c = document.createElement('canvas');
  c.width = c.height = SIZE;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#000';
  g.fillRect(0, 0, SIZE, SIZE);
  g.strokeStyle = g.fillStyle = '#fff';
  g.lineCap = g.lineJoin = 'round';
  for (let x = -1; x < 2; x++)
    for (let y = -1; y < 2; y++) {
      g.setTransform(1, 0, 0, 1, x * SIZE, y * SIZE);
      f(g, SIZE);
    }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.filter = `blur(${blur}px)`;
  g.globalAlpha = 1;
  g.drawImage(c, 0, 0);
  const d = g.getImageData(0, 0, SIZE, SIZE).data,
    a = new Float32Array(SIZE * SIZE);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4] / 255;
  return a;
}

/* Упаковать: наклон по двум осям в R и G, шероховатость в B, оттенок в A. Середина 0,5 ничего не меняет */
export function pack(height, rough, tone, gain) {
  const N = SIZE,
    o = new Uint8Array(N * N * 4),
    b = x => clamp(x, 0, 1) * 255;
  for (let y = 0, i = 0; y < N; y++)
    for (let x = 0; x < N; x++, i++) {
      const dx = height[y * N + ((x + 1) % N)] - height[y * N + ((x + N - 1) % N)],
        dy = height[((y + 1) % N) * N + x] - height[((y + N - 1) % N) * N + x];
      o[i * 4] = b(0.5 + dx * gain);
      o[i * 4 + 1] = b(0.5 + dy * gain);
      o[i * 4 + 2] = b(rough(i));
      o[i * 4 + 3] = b(tone(i));
    }
  return o;
}
