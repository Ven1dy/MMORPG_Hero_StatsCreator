/**
 * Пряди шерсти, перья и чешуйки поверх вылепленной шкуры: клинья из четырех граней, растут внахлест.
 */
import { dice } from './pet-mesh.js';

/* Клинья по куску шкуры base из pet-mesh.js. Генератор: останавливается каждые 400 точек, готовые клинья - итог последнего шага.
   len(p, n) - длина пряди в точке, 0 - прядей нет; flow(p, n) - куда лежит шерсть;
   gap - шаг в долях длины, lift - насколько прядь отстает от тела (число или функция), wide - полуширина в долях длины,
   root и tip - яркость корня и кончика, bulge - высота гребня, blunt - тупой конец у пера и чешуи */
export function* strandSteps(base, { len, flow, gap = 0.5, lift = 0.2, wide = 0.2, root = 0.68, tip = 1.25, bulge = 0.1, blunt = 0, seed = 1, wild = 0.45 }) {
  const { pos, nor, col, skin } = base,
    n = pos.length / 3,
    roll = dice(seed),
    cells = new Map(),
    cell = 0.05,
    out = { pos: [], nor: [], col: [], skin: [], ix: [] },
    jump = [7919, 6101, 5003].find(q => n % q) ?? 1;
  /* Место свободно, если ближе r нет другой пряди */
  const free = (x, y, z, r) => {
    const m = Math.ceil(r / cell),
      [i, j, k] = [x, y, z].map(v => Math.round(v / cell));
    for (let a = -m; a <= m; a++)
      for (let b = -m; b <= m; b++)
        for (let c = -m; c <= m; c++)
          for (const q of cells.get((i + a) * 73856093 + (j + b) * 19349663 + (k + c) * 83492791) ?? [])
            if ((q[0] - x) ** 2 + (q[1] - y) ** 2 + (q[2] - z) ** 2 < r * r) return false;
    const key = i * 73856093 + j * 19349663 + k * 83492791;
    cells.has(key) ? cells.get(key).push([x, y, z]) : cells.set(key, [[x, y, z]]);
    return true;
  };
  for (let s = 0, i = 0; s < n; s++, i = (i + jump) % n) {
    if (s % 400 === 399) yield;
    const p = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]],
      m = [nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]],
      size = len(p, m);
    if (size <= 0.004 || !free(...p, size * gap)) continue;
    const L = size * (0.75 + roll() * 0.5),
      up = typeof lift === 'function' ? lift(p, m) : lift,
      t = flow(p, m).map(v => v + (roll() - 0.5) * wild),
      dot = t[0] * m[0] + t[1] * m[1] + t[2] * m[2],
      d = t.map((v, q) => v - m[q] * dot),
      l = Math.hypot(...d) || 1,
      along = d.map(v => v / l),
      side = [
        along[1] * m[2] - along[2] * m[1],
        along[2] * m[0] - along[0] * m[2],
        along[0] * m[1] - along[1] * m[0],
      ],
      w = L * wide,
      at = (a, b, c) => p.map((v, q) => v + along[q] * a * L + side[q] * b * w + m[q] * c * L),
      o = out.pos.length / 3,
      shade = 0.88 + roll() * 0.26,
      add = (point, sway, tilt, light) => {
        const v = m.map((x, q) => x + side[q] * sway - along[q] * tilt),
          e = Math.hypot(...v);
        out.pos.push(...point);
        out.nor.push(v[0] / e, v[1] / e, v[2] / e);
        for (let q = 0; q < 3; q++) out.col.push(col[i * 3 + q] * light * shade);
        for (let q = 0; q < 4; q++) out.skin.push(skin[i * 4 + q]);
      };
    add(at(-0.12, 0, -0.03), 0, 0, root);
    add(at(0.42, 1, up * 0.42), 0.55, 0, 0.92);
    add(at(0.42, 0, up * 0.5 + bulge), 0, 0.1, 1.05);
    add(at(0.42, -1, up * 0.42), -0.55, 0, 0.92);
    if (blunt) {
      add(at(0.85, 0.62, up * 0.72), 0.4, 0, tip * 0.9);
      add(at(0.85, -0.62, up * 0.72), -0.4, 0, tip * 0.9);
      add(at(1, 0, up * 0.75 + bulge * 0.4), 0, 0, tip);
      out.ix.push(o, o + 1, o + 2, o, o + 2, o + 3, o + 1, o + 4, o + 2, o + 2, o + 5, o + 3, o + 4, o + 6, o + 2, o + 2, o + 6, o + 5);
    } else {
      add(at(1, 0, up * 0.7), 0, 0, tip);
      out.ix.push(o, o + 1, o + 2, o, o + 2, o + 3, o + 1, o + 4, o + 2, o + 2, o + 4, o + 3);
    }
  }
  return out;
}

/* Все клинья сразу, без остановок */
export function strands(base, look) {
  const work = strandSteps(base, look);
  let step = work.next();
  while (!step.done) step = work.next();
  return step.value;
}

/* Убрать пряди там, где лежит снаряжение: keep(точка корня) -> оставить ли */
export function shear(hair, keep) {
  const verts = hair.pos.length / 3,
    each = (hair.ix.length / verts) * 5 === 12 ? 5 : 7,
    faces = each === 5 ? 12 : 18,
    ix = [];
  for (let i = 0, o = 0; o < verts; o += each, i += faces)
    if (keep([hair.pos[o * 3], hair.pos[o * 3 + 1], hair.pos[o * 3 + 2]])) for (let q = 0; q < faces; q++) ix.push(hair.ix[i + q]);
  return { ...hair, ix };
}
