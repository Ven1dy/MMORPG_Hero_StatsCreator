/**
 * Глаз: радужка с волокнами, узкий зрачок, стеклянный купол.
 */
import { TAU } from '../kit/math.js';
import { T } from '../kit/three.js';
import { frame, pan } from './jewel-shapes.js';
import { painted } from './jewel-stones.js';

/* Радужка: вогнутый диск с волокнами, темная кайма */
export function iris(r, ry = r) {
  const f = [],
    c = [],
    N = 72,
    R = [0.02, 0.2, 0.42, 0.66, 0.86, 1],
    at = (i, j) => {
      const a = (i / N) * TAU,
        wob = 1 + 0.05 * Math.sin(i * 2.4) * (j % 5 ? 1 : 0);
      return [Math.cos(a) * R[j] * r * wob, Math.sin(a) * R[j] * ry * wob, (R[j] ** 2 - 1) * 0.16 * r];
    },
    tone = (i, j) => [1.9, 1.7, 1.25, 0.95, 0.5, 0.08][j] * (0.68 + 0.4 * Math.sin((i % N) * 1.9) + 0.22 * Math.sin((i % N) * 4.3 + j));
  for (let i = 0; i < N; i++)
    for (let j = 0; j < R.length - 1; j++)
      for (const [a, b] of [[i, j], [i, j + 1], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i + 1, j]]) {
        f.push(...at(a, b));
        const v = Math.max(0.03, tone(a, b));
        c.push(v, v, v);
      }
  return painted(f, c);
}

/* Глаз: радужка, узкий зрачок со светящейся каймой, стеклянный купол */
export function eyeball(J, r, z, { ry = r, slit = 0.17, tilt = 0 } = {}) {
  const { add } = J,
    line = Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * TAU,
        s = Math.sin(a);
      return [Math.cos(a) * r * slit * (1 - 0.55 * s * s), s * ry * 0.74];
    });
  add('glass', iris(r, ry), [0, 0, z], [0, 0, 0], 1, 60);
  add('lit', frame(line, [[-0.004, 0], [0, 0.012], [r * 0.045, 0.008], [r * 0.045, -0.02]]), [0, 0, z - r * 0.06], [0, 0, tilt]);
  add('pupil', pan(line, [[0, 0.03], [0.6, 0.026], [1, 0], [1, -0.05], [0, -0.05]]), [0, 0, z - r * 0.06], [0, 0, tilt]);
  const dome = new T.SphereGeometry(1, 36, 12, 0, TAU, 0, Math.PI / 2).rotateX(Math.PI / 2);
  add('lens', dome.scale(r * 1.02, ry * 1.02, r * 0.5), [0, 0, z], [0, 0, 0], 1, 80);
}
