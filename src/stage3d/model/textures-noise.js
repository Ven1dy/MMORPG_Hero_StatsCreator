/**
 * Поля высот для текстур доспеха: шум, ячейки и линии на квадрате, который повторяется без шва.
 */

/* Сторона текстуры в точках */
export const SIZE = 256;

/* Случайные числа с зерном: текстуры одинаковы при каждой загрузке */
export const seeded = s => () => {
  s = (s * 1664525 + 1013904223) >>> 0;
  return s / 4294967296;
};

/* Поле высот: f(u, v, i) от 0 до 1 по обеим осям, i - номер точки в готовых сетках */
export function field(f) {
  const a = new Float32Array(SIZE * SIZE);
  for (let y = 0, i = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++, i++) a[i] = f(x / SIZE, y / SIZE, i);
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

/* Рисунок белым по черному на холсте: f(ctx, сторона). Рисуется девять раз, поэтому край сходится */
export function drawn(f, blur = 1) {
  const c = globalThis.document ? document.createElement('canvas') : new OffscreenCanvas(SIZE, SIZE);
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

/* Байт из доли: дробная часть отбрасывается */
const byte = x => (x < 0 ? 0 : x > 1 ? 255 : x * 255);

/* Упаковать: наклон по двум осям в R и G, шероховатость в B, оттенок в A. Середина 0,5 ничего не меняет */
export function pack(height, rough, tone, gain) {
  const N = SIZE,
    o = new Uint8Array(N * N * 4);
  for (let y = 0, i = 0; y < N; y++) {
    const up = ((y + 1) % N) * N,
      down = ((y + N - 1) % N) * N;
    for (let x = 0; x < N; x++, i++) {
      const dx = height[y * N + ((x + 1) % N)] - height[y * N + ((x + N - 1) % N)],
        dy = height[up + x] - height[down + x];
      o[i * 4] = byte(0.5 + dx * gain);
      o[i * 4 + 1] = byte(0.5 + dy * gain);
      o[i * 4 + 2] = byte(rough(i));
      o[i * 4 + 3] = byte(tone(i));
    }
  }
  return o;
}
