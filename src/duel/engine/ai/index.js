/**
 * Выбор действия бойца.
 */
import { actArcher } from './archer.js';
import { actMage } from './mage.js';
import { actWarrior } from './warrior.js';
import { enemyOf } from '../battle-log.js';

/* Что боец делает на этом шаге: закончить чтение умения или выбрать новое действие */
export function chooseAction(battle, f) {
  const e = enemyOf(battle, f),
    c = f.d.c;
  f.run = 0;
  if (f.cast) {
    if (battle.time >= f.cast.t) {
      const q = f.cast;
      f.cast = null;
      q.f();
      if (f.hp <= 0) return;
    } else return;
  }
  if (e.inv > battle.time && c !== 'w') return;
  if (c === 'w') actWarrior(battle, f);
  else if (c === 'a') actArcher(battle, f);
  else actMage(battle, f);
}
