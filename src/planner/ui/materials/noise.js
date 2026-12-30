/**
 * Шум для фонов: одинаковый при каждом запуске.
 */

/* Готовые случайные числа, чтобы узор всегда был одинаковым */
export const NOISE = Float32Array.from({ length: 8192 }, (_, i) => {
  const x = Math.sin(i * 91.7 + 3.1) * 43758.5;
  return x - Math.floor(x);
});

/* Гладкий шум, бесшовный по краям. x и y не меньше нуля. Вызывается миллионы раз, поэтому без вложенных функций */
export const smoothNoise = (x, y, px, py, s) => {
  const X = Math.floor(x),
    Y = Math.floor(y);
  let f = x - X,
    g = y - Y;
  f = f * f * (3 - 2 * f);
  g = g * g * (3 - 2 * g);
  const x0 = (X % px) * 73 + s * 997,
    x1 = ((X + 1) % px) * 73 + s * 997,
    y0 = (Y % py) * 179,
    y1 = ((Y + 1) % py) * 179;
  const a = NOISE[(x0 + y0) & 8191],
    b = NOISE[(x1 + y0) & 8191],
    c = NOISE[(x0 + y1) & 8191],
    d = NOISE[(x1 + y1) & 8191];
  return a + (b - a) * f + (c - a) * g + (a - b - c + d) * f * g;
};

/* Несколько слоев шума: крупные пятна и мелкая рябь */
export const layeredNoise = (u, v, fx, fy, o, s) => {
  let r = 0,
    a = 0.5;
  for (let i = 0; i < o; i++) {
    r += a * smoothNoise(u * fx, v * fy, fx, fy, s + i);
    fx *= 2;
    fy *= 2;
    a *= 0.5;
  }
  return r;
};
