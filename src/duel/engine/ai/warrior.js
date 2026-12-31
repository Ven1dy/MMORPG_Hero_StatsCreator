/**
 * Как дерется воин: защита, рывок, мощный удар, обычный удар.
 */
import { EFFECTS } from '../../../character/data/game.js';
import { distance, enemyOf, logEvent } from '../battle-log.js';
import { buffTime, stun } from '../control.js';
import { takeDamage } from '../health.js';
import { attackRate, isReady, move, nextAttack, payMana, startCooldown } from '../resources.js';
import { SKILLS } from '../skills.js';
import { useSkill } from '../specials.js';
import { strike } from '../strike.js';

export function actWarrior(battle, f) {
  const e = enemyOf(battle, f),
    a = f.d,
    D = distance(battle),
    dir = Math.sign(e.x - f.x) || 1,
    k = SKILLS.w;
  if (isReady(battle, f, 'guard') && f.hp < a.hpM * 0.6) {
    f.g = battle.time + buffTime(f, k.guard[3]);
    startCooldown(battle, f, 'guard', k.guard[1]);
    logEvent(battle, f, 'buff', 0, { n: k.guard[0] });
  }
  if (
    D > k.hit[1] + 1 &&
    D <= k.dash[2] &&
    (isReady(battle, f, 'dash') || f.dash2) &&
    f.root <= battle.time &&
    payMana(battle, f, k.dash[4])
  ) {
    const two = a.B.head && !f.dash2 && isReady(battle, f, 'dash');
    if (!f.dash2) startCooldown(battle, f, 'dash', k.dash[1] * (a.S(2, 5) ? 1 - EFFECTS.s2v / 100 : 1));
    else useSkill(battle, f);
    f.dash2 = two ? 1 : 0;
    logEvent(battle, f, 'dash', D, { n: k.dash[0] });
    f.x = e.x - dir * 2;
    strike(battle, f, k.dash[3], k.dash[0]);
    if (a.S(2, 5) && EFFECTS.s2d) strike(battle, f, EFFECTS.s2d / 100, 'Грозовой след', { sure: 1 });
    stun(battle, e, k.dash[5] + (a.B.legs ? EFFECTS.bwle : 0), k.dash[0]);
    f.atkT = battle.time + 0.3;
    return;
  }
  if (D > k.hit[1]) {
    move(battle, f, dir);
    return;
  }
  if (isReady(battle, f, 'heavy') && battle.time >= f.atkT - 0.1 && payMana(battle, f, k.heavy[3])) {
    startCooldown(battle, f, 'heavy', k.heavy[1]);
    strike(battle, f, k.heavy[2], k.heavy[0], { k: 'heavy' });
    if (a.tr && f.store > 0 && f.hp > 0) {
      takeDamage(battle, e, (f.store * EFFECTS.tw) / 100, f, 'Ярость Гидры');
      f.store = 0;
    }
    f.atkT = nextAttack(battle, f, 0.7 / attackRate(battle, f));
    return;
  }
  if (battle.time >= f.atkT) {
    strike(battle, f, k.hit[2] / a.sp, k.hit[0]);
    if (a.B.hands && ++f.n % EFFECTS.bwha === 0) strike(battle, f, k.hit[2] / a.sp, k.hit[0]);
    f.atkT = nextAttack(battle, f, 1 / attackRate(battle, f));
  }
}
