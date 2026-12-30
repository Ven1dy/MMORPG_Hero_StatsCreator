/**
 * Плавные числа: таблица по высоте, смешивание, ступень.
 */

/* Плавная таблица: строки [y, ...числа] по возрастанию y, ответ - числа на высоте y.
   Посчитана заранее на N отметках, между ними прямая */
export function table(rows, N = 240) {
  const f = smooth(rows),
    low = rows[0][0],
    high = rows[rows.length - 1][0],
    memo = Array.from({ length: N + 2 }, (_, i) => f(low + ((high - low) * i) / N));
  return y => {
    const t = Math.min(1, Math.max(0, (y - low) / (high - low))) * N,
      i = t | 0,
      a = memo[i],
      b = memo[i + 1];
    return a.map((v, n) => v + (b[n] - v) * (t - i));
  };
}

function smooth(rows) {
  return y => {
    let i = 0;
    while (i < rows.length - 2 && y > rows[i + 1][0]) i++;
    const a = rows[i],
      b = rows[i + 1],
      k = Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0]))),
      pre = rows[i - 1] || a,
      post = rows[i + 2] || b,
      h = b[0] - a[0];
    return a.slice(1).map((v, n) => {
      const w = b[n + 1],
        m0 = ((w - pre[n + 1]) / (b[0] - pre[0])) * h,
        m1 = ((post[n + 1] - v) / (post[0] - a[0])) * h,
        k2 = k * k,
        k3 = k2 * k;
      return (2 * k3 - 3 * k2 + 1) * v + (k3 - 2 * k2 + k) * m0 + (3 * k2 - 2 * k3) * w + (k3 - k2) * m1;
    });
  };
}

export const mix = (a, b, k) => a + (b - a) * k;
export const step = (a, b, x) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
