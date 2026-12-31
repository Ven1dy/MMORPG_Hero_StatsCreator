/**
 * Точки лепки: где поверхность проходит через кубики сетки и куда она там смотрит.
 */

/* Ребра кубика: пары углов, номер угла - биты x, y, z */
const EDGES = [];
for (let q = 0; q < 8; q++) for (const bit of [1, 2, 4]) if (!(q & bit)) EDGES.push([q, q | bit]);

/* Номер мелкого куба, в котором лежит клетка */
const partOf = (b, x, y, z) => ((x - b.i) >> 1) | (((y - b.j) >> 1) << 1) | (((z - b.k) >> 1) << 2);

/* Точка кубика: середина пересечений его ребер, потом шаг точно на поверхность. Номера точек остаются в ids */
export function points({ v, ids, sy, sz, blocks }, [x0, y0, z0], h) {
  const at = Int32Array.from({ length: 8 }, (_, q) => (q & 1) + (q & 2 ? sy : 0) + (q & 4 ? sz : 0)),
    e = h * 0.4;
  let n = 0;
  for (const b of blocks)
    for (let z = b.k; z < b.k1; z++)
      for (let y = b.j; y < b.j1; y++)
        for (let x = b.i, o = x + y * sy + z * sz; x < b.i1; x++, o++) {
          if (!b.parts[partOf(b, x, y, z)]) continue;
          let neg = 0;
          for (let q = 0; q < 8; q++) if (v[o + at[q]] < 0) neg++;
          if (neg && neg < 8) ids[o] = n++;
        }
  const pos = new Float32Array(n * 3),
    nor = new Float32Array(n * 3);
  let w = 0;
  for (const b of blocks)
    for (let z = b.k; z < b.k1; z++)
      for (let y = b.j; y < b.j1; y++)
        for (let x = b.i, o = x + y * sy + z * sz; x < b.i1; x++, o++) {
          if (ids[o] < 0) continue;
          const g = b.parts[partOf(b, x, y, z)];
          let m = 0,
            px = 0,
            py = 0,
            pz = 0;
          for (let s = 0; s < 12; s++) {
            const q = EDGES[s][0],
              bit = EDGES[s][1] - q,
              a = v[o + at[q]],
              c = v[o + at[q + bit]];
            if (a < 0 === c < 0) continue;
            const t = a / (a - c);
            px += (q & 1) + (bit === 1 ? t : 0);
            py += ((q & 2) >> 1) + (bit === 2 ? t : 0);
            pz += ((q & 4) >> 2) + (bit === 4 ? t : 0);
            m++;
          }
          const X = x0 + (x + px / m) * h,
            Y = y0 + (y + py / m) * h,
            Z = z0 + (z + pz / m) * h,
            /* Четыре точки вокруг дают и наклон, и остаток расстояния */
            p1 = g(X + e, Y - e, Z - e),
            p2 = g(X - e, Y - e, Z + e),
            p3 = g(X - e, Y + e, Z - e),
            p4 = g(X + e, Y + e, Z + e),
            a = p1 - p2 - p3 + p4,
            d = p3 + p4 - p1 - p2,
            c = p2 + p4 - p1 - p3,
            l = Math.sqrt(a * a + d * d + c * c) || 1,
            s = Math.max(-h, Math.min(h, (p1 + p2 + p3 + p4) / 4));
          pos[w] = X - (a / l) * s;
          nor[w++] = a / l;
          pos[w] = Y - (d / l) * s;
          nor[w++] = d / l;
          pos[w] = Z - (c / l) * s;
          nor[w++] = c / l;
        }
  return { pos, nor };
}
