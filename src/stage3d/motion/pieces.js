/**
 * Связные куски слитой сетки: наплечник, ремень, заклепка. Вершины в одной точке считаются одной,
 * иначе у граненых форм каждый треугольник стал бы отдельным куском.
 */

const GRID = 4000;

/* Таблица с открытой адресацией: быстрее Map на десятках тысяч вершин */
let table = new Int32Array(1 << 17);

function weld(p, n, join) {
  let size = 1 << 12;
  while (size < n * 2) size <<= 1;
  if (table.length < size) table = new Int32Array(size);
  table.fill(-1, 0, size);
  const mask = size - 1;
  for (let i = 0; i < n; i++) {
    const x = Math.round(p[i * 3] * GRID),
      y = Math.round(p[i * 3 + 1] * GRID),
      z = Math.round(p[i * 3 + 2] * GRID);
    let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & mask;
    for (;;) {
      const k = table[h];
      if (k < 0) {
        table[h] = i;
        break;
      }
      if (Math.round(p[k * 3] * GRID) === x && Math.round(p[k * 3 + 1] * GRID) === y && Math.round(p[k * 3 + 2] * GRID) === z) {
        join(k, i);
        break;
      }
      h = (h + 1) & mask;
    }
  }
}

/* Возвращает { of, list }: of - номер куска каждой вершины, list - [{ count, lo, hi, mid, first }] */
export function findPieces(geometry) {
  const p = geometry.attributes.position.array,
    n = geometry.attributes.position.count,
    ix = geometry.index?.array,
    up = new Int32Array(n);
  for (let i = 0; i < n; i++) up[i] = i;
  const root = i => {
      while (up[i] !== i) i = up[i] = up[up[i]];
      return i;
    },
    join = (a, b) => {
      a = root(a);
      b = root(b);
      if (a !== b) up[b] = a;
    };
  if (ix) for (let k = 0; k < ix.length; k += 3) (join(ix[k], ix[k + 1]), join(ix[k], ix[k + 2]));
  else for (let k = 0; k < n; k += 3) (join(k, k + 1), join(k, k + 2));
  weld(p, n, join);
  const of = new Int32Array(n),
    id = new Int32Array(n).fill(-1),
    list = [];
  for (let i = 0; i < n; i++) {
    const r = root(i);
    if (id[r] < 0) {
      id[r] = list.length;
      list.push({ count: 0, lo: [99, 99, 99], hi: [-99, -99, -99], first: i });
    }
    const s = list[(of[i] = id[r])];
    s.count++;
    for (let c = 0; c < 3; c++) {
      const v = p[i * 3 + c];
      if (v < s.lo[c]) s.lo[c] = v;
      if (v > s.hi[c]) s.hi[c] = v;
    }
  }
  for (const s of list) {
    s.mid = s.lo.map((v, c) => (v + s.hi[c]) / 2);
    s.size = Math.max(...s.lo.map((v, c) => s.hi[c] - v));
  }
  return { of, list };
}
