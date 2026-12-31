/**
 * Помощники лепки тела: точки между суставами и затухание складок ткани.
 */

/* Точка между a и b */
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/* Точка со сдвигом */
export const shift = (a, x, y, z) => [a[0] + x, a[1] + y, a[2] + z];

/* Складка гаснет с расстоянием от сустава p: дальше 4,3 радиуса ее нет */
export const near = ([a, b, c], r) => {
  const k = 1 / (r * r);
  return (x, y, z) => {
    const e = x - a,
      f = y - b,
      g = z - c,
      d = (e * e + f * f + g * g) * k;
    return d > 18.5 ? 0 : Math.exp(-d);
  };
};

/* То же по высоте: вокруг y на полосе шириной r */
export const level = (y, r) => {
  const d = (y / r) ** 2;
  return d > 18.5 ? 0 : Math.exp(-d);
};
