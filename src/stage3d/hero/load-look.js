/**
 * Загрузка картинок облика из папки c.
 */
import { T } from '../kit/three.js';

export const textureLoader = new T.TextureLoader();

export const textureCache = {};

/* Картинка по адресу; каждая грузится один раз. null, если файла нет */
export const loadTexture = (u, srgb) =>
  (textureCache[u] ??= new Promise(ok =>
    textureLoader.load(
      u,
      t => {
        if (srgb) t.colorSpace = T.SRGBColorSpace;
        t.anisotropy = 8;
        ok(t);
      },
      undefined,
      () => ok(null),
    ),
  ));

/* У этих обликов есть карта свечения *-e.webp */
export const GLOWING_LOOKS = new Set(['w3', 'w4', 'w5', 'a4', 'm3', 'm4', 'm5']);

/* Четыре карты облика: цвет, нормали, глубина, свечение */
export const loadLook = (n, e) =>
  Promise.all([
    loadTexture(`img/character/${n}.webp`, 1),
    loadTexture(`img/character/${n}-n.webp`),
    loadTexture(`img/character/${n}-d.webp`),
    e ? loadTexture(`img/character/${n}-e.webp`, 1) : null,
  ]);
