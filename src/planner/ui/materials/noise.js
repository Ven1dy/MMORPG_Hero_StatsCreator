/**
 * Шум для фонов: одинаковый при каждом запуске.
 */

/* Готовые случайные числа, чтобы узор всегда был одинаковым */
export const NOISE = Float32Array.from({ length: 8192 }, (_, i) => {
  const x = Math.sin(i * 91.7 + 3.1) * 43758.5;
  return x - Math.floor(x);
});

/* Гладкий шум, бесшовный по краям */
export const smoothNoise = (x, y, px, py, s) => {
  const X = Math.floor(x),
    Y = Math.floor(y);
  let f = x - X,
    g = y - Y;
  f = f * f * (3 - 2 * f);
  g = g * g * (3 - 2 * g);
  const h = (a, b) => NOISE[((((a % px) + px) % px) * 73 + (((b % py) + py) % py) * 179 + s * 997) & 8191];
  const a = h(X, Y),
    b = h(X + 1, Y),
    c = h(X, Y + 1),
    d = h(X + 1, Y + 1);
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
