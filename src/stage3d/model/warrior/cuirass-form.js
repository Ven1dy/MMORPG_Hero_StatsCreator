/**
 * Форма кирасы: плоская широкая грудь, крутые бока, сужение к поясу.
 */
import { lerp } from '../../../core/math.js';
import { vec3 } from '../../kit/math.js';
import { RAD, surface, table } from './surfaces.js';

/* Высота -> полуширина, глубина спереди, глубина сзади */
const HULL = table([
  [2.02, 0.29, 0.215, 0.215],
  [2.16, 0.283, 0.21, 0.215],
  [2.32, 0.315, 0.245, 0.235],
  [2.48, 0.375, 0.29, 0.265],
  [2.64, 0.43, 0.315, 0.285],
  [2.78, 0.436, 0.305, 0.28],
  [2.88, 0.42, 0.275, 0.255],
  [2.97, 0.3, 0.21, 0.2],
  [3.04, 0.2, 0.17, 0.16],
]);
const BOX = 2.7;

/* Точка кирасы: угол от груди в градусах, высота, отступ. Сечение - прямоугольник со скругленными углами */
export function hullPoint(deg, y, off = 0) {
  const [a, f, b] = HULL(y),
    q = deg * RAD,
    s = Math.sin(q),
    c = Math.cos(q),
    r = (Math.abs(s / a) ** BOX + Math.abs(c / (c > 0 ? f : b)) ** BOX) ** (-1 / BOX) + off;
  return vec3(s * r, y, c * r);
}

/* Пластина на кирасе: углы от и до, края top(s) и low(s), отступ off(s, t) */
export const hull = (from, to, top, low, off) =>
  surface(
    (s, t) => hullPoint(lerp(from, to, (s + 1) / 2), lerp(top(s), low(s), t), off(s, t)),
    [0, (top(0) + low(0)) / 2, 0],
  );
