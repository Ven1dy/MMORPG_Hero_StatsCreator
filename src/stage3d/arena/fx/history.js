/**
 * Где были оружие и ноги бойца последнюю секунду боя: по этому строятся след клинка, рывок и место исчезновения.
 */

const SIZE = 110,
  STRIDE = 10,
  MIN_STEP = 1 / 100;

/* Смещения точек в записи */
export const TIP = 1,
  HAND = 4,
  FEET = 7;

/* Кольцо записей { время, острие, рукоять, ноги }. Время - время боя, поэтому пауза его не двигает */
export function makeHistory() {
  const a = new Float64Array(SIZE * STRIDE);
  let n = 0,
    head = -1;
  const row = j => ((head - j + SIZE) % SIZE) * STRIDE,
    put = (o, p) => {
      a[o] = p.x;
      a[o + 1] = p.y;
      a[o + 2] = p.z;
    },
    take = (p, q, k, out) => {
      out.x = a[p] + (a[q] - a[p]) * k;
      out.y = a[p + 1] + (a[q + 1] - a[p + 1]) * k;
      out.z = a[p + 2] + (a[q + 2] - a[p + 2]) * k;
      return true;
    };
  return {
    clear() {
      n = 0;
      head = -1;
    },
    /* Запомнить точки в секунду t. Слишком частые записи пропускаются */
    add(t, tip, hand, feet) {
      if (n && t - a[row(0)] < MIN_STEP) return;
      head = (head + 1) % SIZE;
      n = Math.min(SIZE, n + 1);
      const o = head * STRIDE;
      a[o] = t;
      put(o + TIP, tip);
      put(o + HAND, hand);
      put(o + FEET, feet);
    },
    /* Точка what в секунду t, между записями плавно. false - записей нет */
    at(t, what, out) {
      if (!n) return false;
      let j = 0;
      while (j < n - 1 && a[row(j)] > t) j++;
      const p = row(j),
        q = j ? row(j - 1) : p,
        d = a[q] - a[p],
        k = d > 0 ? Math.min(1, Math.max(0, (t - a[p]) / d)) : 0;
      return take(p + what, q + what, k, out);
    },
    /* Последняя точка строго раньше t: место до телепорта. false - записей нет */
    before(t, what, out) {
      for (let j = 0; j < n; j++) {
        const p = row(j);
        if (a[p] < t - 1e-6) return take(p + what, p + what, 0, out);
      }
      return false;
    },
  };
}
