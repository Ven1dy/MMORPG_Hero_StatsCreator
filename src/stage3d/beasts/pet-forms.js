/**
 * Формы питомцев для лепки поверх sculpt-forms.js и поиск точки на вылепленной поверхности.
 */

/* Эллипсоид с наклоном вокруг оси x: pitch > 0 поднимает передний край */
export const egg = (c, r, k = 0.05, pitch = 0) => {
  const [x, y, z] = c,
    [a, b, e] = r,
    co = Math.cos(pitch),
    si = Math.sin(pitch);
  return {
    k,
    d(px, py, pz) {
      const v = py - y,
        w = pz - z,
        X = (px - x) / a,
        Y = (v * co - w * si) / b,
        Z = (w * co + v * si) / e,
        m = Math.sqrt(X * X + Y * Y + Z * Z),
        n = Math.sqrt((X / a) ** 2 + (Y / b) ** 2 + (Z / e) ** 2);
      return n < 1e-6 ? -Math.min(a, b, e) : (m * (m - 1)) / n;
    },
  };
};

/* Капсула, сплющенная по x: wide < 1 - узкая и глубокая (грудь, плечо), > 1 - широкая и плоская */
export const slab = (a, b, ra, rb, k = 0.05, wide = 0.7) => {
  const u = b[0] - a[0],
    v = b[1] - a[1],
    w = b[2] - a[2],
    l = u * u + v * v + w * w || 1e-9,
    s = Math.min(1, wide);
  return {
    k,
    d(px, py, pz) {
      const e = px - a[0],
        f = py - a[1],
        g = pz - a[2],
        t = Math.max(0, Math.min(1, (e * u + f * v + g * w) / l));
      return (Math.sqrt(((e - u * t) / wide) ** 2 + (f - v * t) ** 2 + (g - w * t) ** 2) - ra - (rb - ra) * t) * s;
    },
  };
};

/* Стопа с четырьмя пальцами: x и z - место, r - полуширина */
export const paw = (x, z, r = 0.05) => [
  egg([x, r * 0.8, z], [r, r * 0.8, r * 1.25], r * 0.6),
  ...[-0.54, -0.18, 0.2, 0.56].map((d, i) =>
    egg([x + d * r, r * 0.54, z + r * (i % 3 ? 1.18 : 0.98)], [r * 0.31, r * 0.52, r * 0.64], r * 0.16),
  ),
];

/* Парная деталь: справа и слева */
export const pair = f => [f(1), f(-1)].flat();

/* Точка поверхности на луче из from вдоль dir (единичный). Луч идет снаружи внутрь */
export function hit(f, from, dir, far = 3) {
  let t = 0;
  for (let i = 0; i < 60 && t < far; i++) {
    const d = f(from[0] + dir[0] * t, from[1] + dir[1] * t, from[2] + dir[2] * t);
    if (d < 0.0008) break;
    t += d * 0.9;
  }
  return [from[0] + dir[0] * t, from[1] + dir[1] * t, from[2] + dir[2] * t];
}

/* Нормаль поверхности в точке */
export function normalAt(f, [x, y, z], e = 0.008) {
  const a = f(x + e, y, z) - f(x - e, y, z),
    b = f(x, y + e, z) - f(x, y - e, z),
    c = f(x, y, z + e) - f(x, y, z - e),
    l = Math.hypot(a, b, c) || 1;
  return [a / l, b / l, c / l];
}

/* Насколько точка открыта небу: 0 - щель, 1 - открыта. Меряем, скоро ли наружу от нее другое тело */
export const openness = (f, x, y, z, a, b, c) => {
  let s = 0;
  for (const d of [0.05, 0.13]) s += Math.max(0, Math.min(1, f(x + a * d, y + b * d, z + c * d) / d));
  return s / 2;
};
