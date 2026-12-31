/**
 * Панцирь из плит: гладкая лепка делится на многоугольные плиты, между ними остаются борозды.
 * Центры плит разбросаны по поверхности, плита прижимается к своей плоскости и получает острые грани.
 */
import { dice } from '../beasts/pet-mesh.js';

/* Сетка ячеек для поиска ближних центров */
const key = (i, j, k) => i * 73856093 + j * 19349663 + k * 83492791;

async function scatter(pos, nor, size, seed, rest) {
  const n = pos.length / 3,
    roll = dice(seed),
    grid = new Map(),
    seeds = [],
    jump = [7919, 6101, 5003].find(q => n % q) ?? 1;
  const near = (x, y, z) => {
    const out = [],
      [i, j, k] = [x, y, z].map(v => Math.round(v / 0.5));
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) out.push(...(grid.get(key(i + a, j + b, k + c)) ?? []));
    return out;
  };
  for (let s = 0, i = 0; s < n; s++, i = (i + jump) % n) {
    if (s % 400 === 0) await rest();
    const p = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]],
      r = size(p) * (0.75 + roll() * 0.5);
    if (near(...p).some(q => Math.hypot(q.p[0] - p[0], q.p[1] - p[1], q.p[2] - p[2]) < Math.min(r, q.r))) continue;
    const one = { p, r, n: [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]], tone: roll() },
      at = key(...p.map(v => Math.round(v / 0.5)));
    grid.has(at) ? grid.get(at).push(one) : grid.set(at, [one]);
    seeds.push(one);
  }
  return near;
}

/* size(p) - поперечник плиты (до 0,45), h - шаг лепки, depth - глубина борозды, flat - насколько плита плоская,
   keep(p) - 0: место без плит. Меняет geo и возвращает { gap, tone }: 1 - дно борозды, свой оттенок каждой плиты */
export async function plate(geo, { size, h, depth = 0.09, flat = 0.7, keep = () => 1, seed = 1 }, rest) {
  const pos = geo.attributes.position.array,
    nor = geo.attributes.normal.array,
    n = pos.length / 3,
    near = await scatter(pos, nor, size, seed, rest),
    gap = new Float32Array(n),
    tone = new Float32Array(n),
    out = Float32Array.from(pos);
  for (let i = 0, o = 0; i < n; i++, o += 3) {
    if (i % 400 === 0) await rest();
    const p = [pos[o], pos[o + 1], pos[o + 2]],
      m = [nor[o], nor[o + 1], nor[o + 2]],
      dot = q => m[0] * q[0] + m[1] * q[1] + m[2] * q[2];
    if (keep(p) < 0.5) continue;
    let a = null,
      b = null,
      da = 9,
      db = 9;
    for (const s of near(...p)) {
      /* плита с обратной стороны тонкой части тела не в счет */
      const d = Math.hypot(s.p[0] - p[0], s.p[1] - p[1], s.p[2] - p[2]) + Math.max(0, 0.2 - dot(s.n)) * 0.4;
      if (d < da) ((db = da), (b = a), (da = d), (a = s));
      else if (d < db) ((db = d), (b = s));
    }
    if (!a) continue;
    tone[i] = a.tone;
    if (b) {
      /* расстояние до границы плит. Ближние вершины встают точно на нее, поэтому борозда ровная */
      const e = b.p.map((v, q) => v - a.p[q]),
        l = Math.hypot(...e),
        far = (db * db - da * da) / (2 * l);
      if (far < h * 0.62) {
        gap[i] = 1;
        const up = dot(e);
        for (let q = 0; q < 3; q++) out[o + q] += ((e[q] - m[q] * up) / l) * far - m[q] * depth;
        continue;
      }
    }
    const lean = (p[0] - a.p[0]) * a.n[0] + (p[1] - a.p[1]) * a.n[1] + (p[2] - a.p[2]) * a.n[2],
      push = Math.max(-0.05, Math.min(0.09, -lean * flat)) + (a.tone - 0.5) * 0.05;
    for (let q = 0; q < 3; q++) out[o + q] += m[q] * push;
  }
  pos.set(out);
  geo.computeVertexNormals();
  return { gap, tone };
}
