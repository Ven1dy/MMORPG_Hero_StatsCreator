/**
 * Сетка расстояний для лепки: значения считаются только в кубах рядом с поверхностью.
 */

/* Кубы сетки: крупный, средний и мелкий, в клетках */
const LARGE = 16,
  BLOCK = 4,
  PART = 2;

/* Расстояния в узлах сетки. Сначала крупные кубы, потом мелкие: значения считаются только рядом с поверхностью */
export function sample(f, [x0, y0, z0, x1, y1, z1], h) {
  const nx = Math.ceil((x1 - x0) / h) + 1,
    ny = Math.ceil((y1 - y0) / h) + 1,
    nz = Math.ceil((z1 - z0) / h) + 1,
    sy = nx,
    sz = nx * ny,
    v = new Float32Array(sz * nz).fill(NaN),
    blocks = [];
  /* Функция для куба со стороной size клеток: только ближние формы. null - поверхности в кубе нет */
  const near = (g, i, j, k, size) => {
    const x = x0 + (i + size / 2) * h,
      y = y0 + (j + size / 2) * h,
      z = z0 + (k + size / 2) * h,
      r = size * h * 0.87;
    if (Math.abs(g(x, y, z)) > r * 1.3 + (g.loose ?? 0.02)) return null;
    /* В мелком кубе запас больше: точки берутся и чуть снаружи него */
    return g.local ? g.local(x, y, z, size > PART ? r : r * 1.7) : g;
  };
  const fill = (g, i, j, k) => {
    for (let z = k; z <= k + PART && z < nz; z++)
      for (let y = j; y <= j + PART && y < ny; y++)
        for (let x = i, o = x + y * sy + z * sz; x <= i + PART && x < nx; x++, o++) if (v[o] !== v[o]) v[o] = g(x0 + x * h, y0 + y * h, z0 + z * h);
  };
  /* Восемь мелких кубов: у каждого своя функция или null */
  const split = (g, i, j, k) => {
    const parts = [];
    for (let q = 0; q < 8; q++) {
      const a = i + (q & 1) * PART,
        b = j + ((q >> 1) & 1) * PART,
        c = k + (q >> 2) * PART,
        part = a < nx - 1 && b < ny - 1 && c < nz - 1 ? near(g, a, b, c, PART) : null;
      if (part) fill(part, a, b, c);
      parts.push(part);
    }
    blocks.push({ i, j, k, i1: Math.min(nx - 1, i + BLOCK), j1: Math.min(ny - 1, j + BLOCK), k1: Math.min(nz - 1, k + BLOCK), parts });
  };
  const each = (g, i0, j0, k0, i1, j1, k1, step, use) => {
    for (let k = k0; k < Math.min(k1, nz - 1); k += step)
      for (let j = j0; j < Math.min(j1, ny - 1); j += step)
        for (let i = i0; i < Math.min(i1, nx - 1); i += step) {
          const part = near(g, i, j, k, step);
          if (part) use(part, i, j, k);
        }
  };
  each(f, 0, 0, 0, nx, ny, nz, LARGE, (g, i, j, k) => each(g, i, j, k, i + LARGE, j + LARGE, k + LARGE, BLOCK, split));
  return { v, sy, sz, blocks, ids: new Int32Array(v.length).fill(-1) };
}
