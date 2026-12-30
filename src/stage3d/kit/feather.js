/**
 * Перо и листок.
 */
import { extrude, mirror } from './shapes.js';
import { T } from './three.js';

/* Перо: ширина, длина, изгиб */
export function featherGeometry(w = 0.16, L = 1, bend = 0.12) {
  const n = 12,
    p = [],
    uv = [],
    ix = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      h =
        w *
          Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.62)), 0.7) *
          (t > 0.8 ? Math.sqrt(Math.max(0, 1 - ((t - 0.8) / 0.2) ** 2)) : 1) +
        0.002;
    for (let j = 0; j < 5; j++) {
      const s = (j - 2) / 2;
      p.push(
        s * h + bend * 0.35 * t * t,
        t * L - Math.abs(s) * h * 0.35,
        bend * t * t - Math.abs(s) * h * 0.28,
      );
      uv.push(j / 4, t);
      if (i < n && j < 4) {
        const k = i * 5 + j;
        ix.push(k, k + 1, k + 5, k + 1, k + 6, k + 5);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}

/* Листок */
export const leafGeometry = extrude(
  mirror([
    [0, 0],
    [0.045, 0.05],
    [0.05, 0.11],
    [0, 0.22],
  ]),
  0.004,
  0.004,
  1,
);
