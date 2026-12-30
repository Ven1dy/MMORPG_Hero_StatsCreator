/**
 * Форма шлема: сечение по высоте и точка на его поверхности.
 */
import { clamp, lerp } from '../../../core/math.js';
import { vec3 } from '../../kit/math.js';
import { RAD, surface, table } from './surfaces.js';

/* Высота -> полуширина, глубина спереди, глубина сзади */
const HULL = table([
  [3.04, 0.115, 0.2, 0.19],
  [3.14, 0.168, 0.24, 0.212],
  [3.24, 0.205, 0.262, 0.232],
  [3.36, 0.226, 0.268, 0.25],
  [3.46, 0.222, 0.255, 0.248],
  [3.56, 0.19, 0.205, 0.21],
  [3.63, 0.135, 0.135, 0.145],
  [3.68, 0.02, 0.02, 0.02],
]);
const CZ = 0.05;

/* Точка шлема: угол от лица, высота, отступ. Спереди сечение сходится в ребро */
export function helmPoint(deg, y, off = 0) {
  const [a, f, b] = HULL(y),
    q = deg * RAD,
    c = Math.cos(q),
    s = Math.sin(q),
    keel = Math.max(0, 1 - Math.abs(deg) / 62) * 0.07 * clamp((3.62 - y) / 0.14, 0, 1),
    k = 1 / Math.hypot(s / (a + off), c / ((c > 0 ? f : b) + off));
  return vec3(s * (k + keel * 0.2), y, CZ + c * (k + keel) - (c > 0 ? 0.06 * s * s * c : 0));
}

export const helmSurf = (from, to, top, low, off) =>
  surface(
    (s, t) => helmPoint(lerp(from, to, (s + 1) / 2), lerp(top(s), low(s), t), off(s, t)),
    [0, 3.36, CZ],
  );
