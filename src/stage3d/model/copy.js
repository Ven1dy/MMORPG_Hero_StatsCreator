/**
 * Перенос вершин детали в общий массив слитой сетки.
 */
import { T } from '../kit/three.js';

const nm = new T.Matrix3();

/* Записать вершины и нормали формы g через матрицу m в pos и nor, начиная с вершины at */
export function copyPlaced(g, m, pos, nor, at) {
  const { position: p, normal: n } = g.attributes,
    e = m.elements,
    k = nm.getNormalMatrix(m).elements;
  for (let i = 0, o = at * 3; i < p.count; i++, o += 3) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      a = n.getX(i),
      b = n.getY(i),
      c = n.getZ(i),
      nx = k[0] * a + k[3] * b + k[6] * c,
      ny = k[1] * a + k[4] * b + k[7] * c,
      nz = k[2] * a + k[5] * b + k[8] * c,
      l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1);
    pos[o] = e[0] * x + e[4] * y + e[8] * z + e[12];
    pos[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
    pos[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
    nor[o] = nx * l;
    nor[o + 1] = ny * l;
    nor[o + 2] = nz * l;
  }
}
