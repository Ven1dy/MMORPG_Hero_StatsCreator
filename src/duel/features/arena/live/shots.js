/**
 * Снаряды живого боя: когда выпущен и когда попал.
 */
import { PROJECTILES } from '../projectiles.js';
import { clamp, lerp } from '../../../../core/math.js';

/* Падение метеорита и полет обычного снаряда вплотную и на 25 метров, секунд */
const METEOR = 0.55,
  NEAR = 0.14,
  FAR = 0.34;

const LANDED = ['dmg', 'miss', 'parry'];

/* Запись журнала - попадание или промах снаряда */
export const isShot = e => LANDED.includes(e.k) && e.x !== 'dot' && PROJECTILES.has(e.n);

/* Сколько секунд снаряд летит на metres метров */
export const flightTime = (e, metres) =>
  e.n === 'Метеорит' ? METEOR : lerp(NEAR, FAR, clamp(metres / 25, 0, 1));

/* Снаряды боя: from - секунда выпуска, t - секунда попадания */
export const planShots = (log, metres) =>
  log.filter(isShot).map(e => ({ ...e, from: Math.max(0, e.t - flightTime(e, metres(e.t))) }));
