/**
 * Текстуры, нарисованные на холсте.
 */
import { TAU, random } from './math.js';
import { T } from './three.js';

/* Текстура, нарисованная функцией f. srgb - для цветных картинок */
export const canvasTexture = (w, h, f, srgb) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = T.SRGBColorSpace;
  return t;
};

/* Зернистая поверхность: n пятен прозрачности a */
export const grainTexture = (w, h, base, n, a, srgb) =>
  canvasTexture(
    w,
    h,
    g => {
      g.fillStyle = base;
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < n; i++) {
        const v = (Math.random() * 255) | 0;
        g.fillStyle = `rgba(${v},${v},${v},${a})`;
        g.beginPath();
        g.arc(random(w), random(h), random(7, 1), 0, TAU);
        g.fill();
      }
    },
    srgb,
  );

export const gradientTexture = a =>
  canvasTexture(
    4,
    256,
    (g, w, h) => {
      const r = g.createLinearGradient(0, h, 0, 0);
      a.forEach(([s, c]) => r.addColorStop(s, c));
      g.fillStyle = r;
      g.fillRect(0, 0, w, h);
    },
    true,
  );
