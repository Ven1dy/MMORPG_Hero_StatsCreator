/**
 * Износ пластин: вмятины старой брони и рваный край.
 */

/* Вмятины: плавные волны и несколько ударов. seed меняет рисунок, k - глубина */
export const dent = (seed, k) => (s, t) => {
  let v = Math.sin(s * 5.1 + seed) * Math.cos(t * 6.7 + seed * 2.3) * 0.3;
  for (let i = 0; i < 4; i++) {
    const a = Math.sin(seed * 3.1 + i * 12.7) * 0.8,
      b = 0.5 + Math.sin(seed * 5.3 + i * 7.9) * 0.42;
    v -= Math.exp(-((s - a) ** 2) * 40 - (t - b) ** 2 * 90);
  }
  return v * k;
};

/* Рваный край: добавка к высоте края */
export const ragged = (seed, k) => s =>
  k * (Math.abs(Math.sin(s * 9.3 + seed)) * 0.6 + Math.abs(Math.sin(s * 23.1 + seed * 1.7)) * 0.4);
