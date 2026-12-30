/**
 * Смешивание цветов.
 */

/* Смешать два цвета #rrggbb */
export const mixColor = (a, b, t) => {
  const h = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)),
    A1 = h(a),
    B = h(b);
  return (
    '#' +
    A1.map((v, i) =>
      Math.round(v + (B[i] - v) * t)
        .toString(16)
        .padStart(2, '0'),
    ).join('')
  );
};
