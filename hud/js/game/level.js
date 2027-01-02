/**
 * Опыт и уровень без экрана: начисление, перенос остатка на следующий уровень.
 */
import { createBus } from '../core/bus.js';
import { START_EXP, START_LEVEL, needFor } from '../data/level.js';

export function createLevel({ level = START_LEVEL, exp = START_EXP } = {}) {
  const bus = createBus();
  const hero = { ...bus, level, exp, need: needFor(level) };

  hero.gain = amount => {
    hero.exp += amount;
    let up = 0;
    while (hero.exp >= hero.need) {
      hero.exp -= hero.need;
      hero.level++;
      hero.need = needFor(hero.level);
      up++;
    }
    bus.emit('gain', { amount, up });
    if (up) bus.emit('level', { level: hero.level });
  };
  return hero;
}

/* Доля уровня, целые проценты и сколько опыта осталось */
export const expFacts = ({ exp, need }) => ({ part: exp / need, percent: Math.floor((exp / need) * 100), rest: need - exp });
