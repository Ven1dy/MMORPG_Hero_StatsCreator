/**
 * Перспектива пола: перевод точки магического круга в пиксели кадра и обратно. Центр круга - ноль, край - единица, v растет к камере.
 */
import { FLOOR } from '../data/scene.js';

export function floorPoint(u, v) {
  const z = FLOOR.depth - v;
  return { x: FLOOR.vx + ((u + FLOOR.shift) * FLOOR.wide) / z, y: FLOOR.vy + FLOOR.drop / z, scale: FLOOR.wide / z };
}

export function floorAt(x, y) {
  const z = FLOOR.drop / (y - FLOOR.vy);
  return { u: ((x - FLOOR.vx) * z) / FLOOR.wide - FLOOR.shift, v: FLOOR.depth - z };
}
