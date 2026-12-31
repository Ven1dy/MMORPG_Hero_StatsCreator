/**
 * За счет чего вырос герой: какие числа изменились и какие из них видит оценка.
 */
import { diffHeroes } from '../compare.js';
import { STATS } from '../../data/stats.js';

const speed = R => R.src.wsp[0][1];

/* { up, down, blind }: выросло, упало и упало, но оценкой не считается. Строки как у diffHeroes */
export function reasonsOf(model, A, B) {
  const rows = diffHeroes(A, B).filter(r => !(r.id in STATS)),
    counted = r => ['ATK', 'HP', 'PD', 'MD', 'wsp'].includes(r.id) || model.live.has(r.id),
    a = speed(A),
    b = speed(B);
  if (a !== b)
    rows.push({ id: 'wsp', name: 'Скорость оружия', from: a, to: b, delta: b - a, unit: ' в секунду' });
  return {
    up: rows.filter(r => counted(r) && r.delta > 0),
    down: rows.filter(r => counted(r) && r.delta < 0),
    blind: rows.filter(r => !counted(r) && r.delta < 0),
  };
}
