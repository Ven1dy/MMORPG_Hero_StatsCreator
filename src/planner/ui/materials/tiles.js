/**
 * Плитки фонов: кладка и плита. Рисуются и в отдельном потоке, и на странице.
 */
import { layeredNoise } from './noise.js';

/* Нарисовать плитку n x n: hf - высота точки, cf - оттенок. Возвращает обещание с картинкой JPEG */
const bakeTile = (n, base, k, hf, cf) => {
  const H = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) H[y * n + x] = hf(x / n, y / n);
  const off = globalThis.OffscreenCanvas,
    c = off ? new off(n, n) : Object.assign(document.createElement('canvas'), { width: n, height: n });
  const g = c.getContext('2d'),
    im = g.createImageData(n, n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = y * n + x,
        h = H[i],
        l = 1 + (h - H[((y + n - 1) % n) * n + ((x + n - 1) % n)]) * k,
        m = l * (cf ? cf(x / n, y / n, h) : 1);
      for (let j = 0; j < 3; j++) im.data[i * 4 + j] = base[j] * m;
      im.data[i * 4 + 3] = 255;
    }
  g.putImageData(im, 0, 0);
  return off
    ? c.convertToBlob({ type: 'image/jpeg', quality: 0.86 })
    : new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.86));
};

/* Кладка */
const wall = () =>
  bakeTile(
    512,
    [21, 44, 49],
    2.6,
    (u, v) => {
      const w = (layeredNoise(u, v, 8, 8, 2, 1) - 0.37) * 0.02,
        y = (v + w + 1) * 8,
        r = Math.floor(y) % 8,
        x = (u + w + 1) * 4 + (r % 2 ? 0.5 : 0) + (r % 3) * 0.13,
        fx = x - Math.floor(x),
        fy = y - Math.floor(y),
        e = Math.min(fx * 2, (1 - fx) * 2, fy, 1 - fy);
      return Math.min(1, e * 9) * 0.5 + layeredNoise(u, v, 16, 16, 4, 3) * 0.42;
    },
    (u, v, h) => 0.55 + h * 0.62,
  );

/* Плита */
const slate = () =>
  bakeTile(
    384,
    [25, 52, 58],
    1.5,
    (u, v) => layeredNoise(u, v, 6, 6, 6, 11),
    (u, v, h) => 0.72 + h * 0.6,
  );

/* Имя плитки -> рисование */
export const TILES = { wall, slate };
