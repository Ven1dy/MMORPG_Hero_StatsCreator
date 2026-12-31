/**
 * Следы на полу: гарь с тлеющими прожилками, иней, трещины, пятно пустоты. План следов приходит вместе с видом боя.
 */
import { C } from './palette.js';
import { SHAPE } from './shapes.js';
import { phase } from './timing.js';

/* k - сила следа, hot - еще не остыл */
const DRAW = {
  scorch: (s, m, y, k, hot) => s.floor(SHAPE.scorch, m.x, y, m.z, m.r, C.fire, 1.7 * hot * k, 1, 0.82 * k, m.turn),
  void: (s, m, y, k, hot) => s.floor(SHAPE.scorch, m.x, y, m.z, m.r, C.void, 1.5 * hot * k, 1, 0.7 * k, m.turn),
  frost: (s, m, y, k, hot) => s.floor(SHAPE.frost, m.x, y, m.z, m.r, C.ice, (0.2 + 0.25 * hot) * k, 0.97, 0.45 * k, m.turn),
  fissure: (s, m, y, k, hot) => s.floor(SHAPE.fissure, m.x, y, m.z, m.r, C.ember, 0.9 * hot * hot * k, 0, 0.9 * k, m.turn),
};

/* list - [{ t, end, kind, x, z, r, turn }], power(след, секунда) - сила от 0 до 1 */
export function drawMarks({ sprites, time }, list, power) {
  list.forEach((m, i) => {
    const k = power(m, time);
    if (k) DRAW[m.kind](sprites, m, 0.012 + (i % 8) * 0.0015, k, 1 - phase(time - m.t, 0.1, 3.5));
  });
}
