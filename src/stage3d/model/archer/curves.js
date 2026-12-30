/**
 * Числовые помощники формы: плавный ряд по таблице, складка, ступенька, повторяемый шум.
 */

/* Плавный ряд чисел: точки [x, y1, y2, ...] по возрастанию x -> f(x) = [y1, y2, ...] */
export function table(a) {
  const n = a.length,
    m = a.map((p, i) => {
      const l = a[Math.max(0, i - 1)],
        r = a[Math.min(n - 1, i + 1)];
      return p.map((_, j) => (r[j] - l[j]) / (r[0] - l[0] || 1));
    });
  return x => {
    let i = 0;
    while (i < n - 2 && x > a[i + 1][0]) i++;
    const d = a[i + 1][0] - a[i][0],
      t = Math.min(1, Math.max(0, (x - a[i][0]) / d)),
      q = t * t,
      c = q * t,
      out = [];
    for (let j = 1; j < a[i].length; j++)
      out.push(
        a[i][j] * (2 * c - 3 * q + 1) +
          m[i][j] * d * (c - 2 * q + t) +
          a[i + 1][j] * (3 * q - 2 * c) +
          m[i + 1][j] * d * (c - q),
      );
    return out;
  };
}

/* Складка ткани от 0 (узкая впадина) до 1 (круглый гребень) */
export const pleat = x => Math.abs(Math.sin(x)) ** 0.7;

export const step = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* Повторяемый шум от -1 до 1: одинаковый герой при каждой сборке */
export const noise = (x, y = 0) => {
  const h = (i, j) => {
      const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
      return (s - Math.floor(s)) * 2 - 1;
    },
    i = Math.floor(x),
    j = Math.floor(y),
    u = step(0, 1, x - i),
    v = step(0, 1, y - j);
  return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v;
};
