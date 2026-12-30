/**
 * Шитье и руны: тонкие полосы поверх ткани и металла.
 */
import { sheet } from './weave.js';

/* Руна на поверхности: f(s, t) - точка клетки, s вправо, t вверх, i - номер руны */
export const runeCell = (F, f, i) => F.add('ink', sheet(f, { nu: 1, nv: 2, map: (u, v) => [((i % 10) + u) / 10, v] }));

/* Полоса шитья вдоль u, ширина вдоль v. part - 0 побег, 1 лента */
export const laceBand = (F, f, nu, { part = 0, nv = 2, shade, raise = 0.006, out = 'axis' } = {}) =>
  F.add('lace', sheet(f, { nu, nv, shade, raise, out, map: (u, v, l, w) => [(part + v) / 4, (u * l) / (w * 2)] }));
