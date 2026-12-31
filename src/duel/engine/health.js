/**
 * Здоровье: лечение, щиты и потеря.
 */
import { EFFECTS } from '../../character/data/game.js';
import { logEvent } from './battle-log.js';
import { buffTime } from './control.js';
import { checkLowHealth, damageTaken, healTaken } from './specials-health.js';

/* Во сколько раз щит на бойце крепче обычного */
export const shieldPower = f => 1 + f.d.v.shp / 100;

/* n - откуда лечение: 'reg' это обычное восстановление, его в журнале нет
   и исходящее лечение его не усиливает. Погибшего лечение не поднимает */
export function heal(battle, f, v, n) {
  if (f.hp <= 0) return;
  v *= 1 + f.d.v.heal / 100;
  if (n !== 'reg') v *= 1 + f.d.v.hout / 100;
  v *= healTaken(battle, f);
  const b = f.hp;
  f.hp = Math.min(f.d.hpM, f.hp + v);
  if (n === 'reg') f.st.reg += f.hp - b;
  else f.st.heal += f.hp - b;
  if (n && f.hp - b > 1) logEvent(battle, f, 'heal', f.hp - b, { n });
}

/* Снять здоровье. Урон уже посчитан: здесь щит, мана вместо здоровья и спасение от смерти */
export function takeDamage(battle, e, v, f, n, x = {}) {
  if (e.imm > battle.time) return 0;
  v *= damageTaken(battle, e, n);
  if (e.sh > 0) {
    const a = Math.min(e.sh, v);
    e.sh -= a;
    v -= a;
  }
  if (e.d.B.legs && e.d.c === 'm') {
    const a = Math.min(e.mp, (v * EFFECTS.bmle) / 100);
    e.mp -= a;
    v -= a;
  }
  if (v >= e.hp && e.d.c === 'w' && e.d.B.chest && !e.used) {
    e.used = 1;
    v = Math.max(0, e.hp - 1);
    e.imm = battle.time + buffTime(e, EFFECTS.bwch);
    logEvent(battle, e, 'buff', 0, { n: 'Неуязвимость' });
  }
  e.hp -= v;
  if (e.d.tr && e.d.c === 'w') e.store += v;
  if (f) {
    f.st.dmg[n] = (f.st.dmg[n] || 0) + v;
    logEvent(battle, f, 'dmg', v, { n, ...x });
  }
  checkLowHealth(battle, e);
  return v;
}
