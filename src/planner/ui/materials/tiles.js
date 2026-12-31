/**
 * Плитки фонов: кладка, плита, доски, пергамент, ткань. Рисуются и в отдельном потоке, и на странице.
 */
import { layeredNoise } from './noise.js';

const TAU = Math.PI * 2;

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

/* Доски */
const wood = () =>
  bakeTile(
    512,
    [74, 45, 27],
    1.7,
    (u, v) => {
      const p = (v * 5) % 1,
        i = Math.floor(v * 5) % 5;
      const g = layeredNoise((u + i * 0.27) % 1, v, 3, 60, 4, 20 + i);
      return Math.min(1, Math.min(p, 1 - p) * 26) * 0.7 + g * 0.62;
    },
    (u, v, h) => 0.4 + h * 0.62,
  );

/* Пергамент */
const parch = () =>
  bakeTile(
    512,
    [232, 212, 164],
    0.55,
    (u, v) => layeredNoise(u, v, 24, 24, 4, 31),
    (u, v) => 0.86 + 0.26 * layeredNoise(u, v, 3, 3, 5, 37),
  );

/* Ткань */
const cloth = () =>
  bakeTile(
    256,
    [66, 20, 34],
    1.1,
    (u, v) =>
      Math.sin(u * TAU * 64) * 0.05 + Math.sin(v * TAU * 64) * 0.05 + layeredNoise(u, v, 8, 8, 5, 41) * 0.5,
    (u, v, h) => 0.68 + h * 0.75,
  );

/* Имя плитки -> рисование */
export const TILES = { wall, slate, wood, parch, cloth };
