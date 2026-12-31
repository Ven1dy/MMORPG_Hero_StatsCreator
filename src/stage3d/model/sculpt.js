/**
 * Лепка: форма three.js по функции расстояния. Стыков и швов между частями нет.
 * Пример: sculpt(blend([bone(a, b, 0.1, 0.08), blob(c, [0.1, 0.12, 0.1])]), [-1, 0, -1, 1, 2, 1], 0.02).
 */
import { mold } from './sculpt-mold.js';
import { T } from '../kit/three.js';

/* Форма three.js из массивов mold() */
export function shapeFrom({ pos, nor, index }) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.BufferAttribute(nor, 3));
  return g.setIndex(new T.BufferAttribute(index, 1));
}

/* f - из blend(), box - [x0, y0, z0, x1, y1, z1] с запасом, h - шаг сетки: 0,02 для тела, 0,01 для кисти */
export const sculpt = (f, box, h) => shapeFrom(mold(f, box, h));
