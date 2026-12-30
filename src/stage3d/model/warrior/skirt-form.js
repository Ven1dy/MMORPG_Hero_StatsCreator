/**
 * Форма юбки: сечение по высоте и пластина на ней.
 */
import { lerp } from '../../../core/math.js';
import { vec3 } from '../../kit/math.js';
import { RAD, surface, table } from './surfaces.js';

/* Высота -> полуширина и полуглубина */
const BELL = table([
  [0.9, 0.5, 0.4],
  [1.3, 0.475, 0.365],
  [1.6, 0.435, 0.325],
  [1.84, 0.375, 0.28],
  [2.0, 0.32, 0.235],
  [2.12, 0.285, 0.21],
]);

/* Пластина или ткань: углы, верх, низ, отступ; cut(s) поднимает только край, выше ткань ровная */
export const skirt = (from, to, top, low, off, cut = () => 0) =>
  surface(
    (s, t) => {
      const y = lerp(top(s), low(s), t) + cut(s) * Math.max(0, t * 5 - 4),
        [a, b] = BELL(y),
        q = lerp(from(t), to(t), (s + 1) / 2) * RAD,
        d = off(s, t);
      return vec3(Math.sin(q) * (a + d), y, Math.cos(q) * (b + d));
    },
    [0, (top(0) + low(0)) / 2, 0],
  );
