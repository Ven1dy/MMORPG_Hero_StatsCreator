/**
 * Именное оружие с вкладки героя: какие модели берут высокие качества.
 */
import { buildWeapon } from '../weapons/index.js';

/* Именное оружие с вкладки героя: [класс, номер] для высоких ступеней */
export const NAMED = {
  sword: { 6: ['w', 3], 7: ['w', 1], 8: ['w', 4], 9: ['w', 0] },
  bow: { 6: ['a', 1], 7: ['a', 2], 8: ['a', 3], 9: ['a', 4] },
  staff: { 6: ['m', 2], 7: ['m', 3], 8: ['m', 1], 9: ['m', 4] },
};

/* Время и масштаб точек для съемки рисунков: сцена передает свои */
const STILL = { t: { value: 3 }, px: { value: 900 } };

export const named = (kind, k, uniforms = STILL) => {
  const [c, i] = NAMED[kind][k.q];
  return buildWeapon(uniforms, c, i, k.c, k.q);
};
