/**
 * Как дерется маг: волна и телепорт вблизи, метеорит и шары издалека.
 */
import { EFFECTS } from '../../../character/data/game.js';
import { clamp } from '../../../core/math.js';
import { distance, enemyOf, logEvent } from '../battle-log.js';
import { stun } from '../control.js';
import { attackRange, attackRate, castTime, isReady, move, payMana, startCooldown } from '../resources.js';
import { SKILLS, STAFF_SPELLS } from '../skills.js';
import { strike } from '../strike.js';

export function actMage(battle, f) {
  const e = enemyOf(battle, f),
    a = f.d,
    D = distance(battle),
    dir = Math.sign(e.x - f.x) || 1,
    k = SKILLS.m;
  if (D < 6 && isReady(battle, f, 'nova') && payMana(battle, f, k.nova[3])) {
    startCooldown(battle, f, 'nova', k.nova[1]);
    strike(battle, f, k.nova[2], k.nova[0], { ice: 1, k: 'nova' });
    stun(battle, e, k.nova[4], k.nova[0], 1);
    if (a.S(0, 6)) strike(battle, f, k.nova[2], k.nova[0], { ice: 1, k: 'nova' });
    f.atkT = battle.time + 0.4;
    return;
  }
  if (D < 6 && isReady(battle, f, 'blink') && payMana(battle, f, k.blink[3])) {
    startCooldown(battle, f, 'blink', k.blink[1]);
    let to = f.x - dir * k.blink[2];
    if (to < -12 || to > 32) to = f.x + dir * (k.blink[2] + 3);
    f.x = clamp(to, -12, 32);
    logEvent(battle, f, 'jump', 0, { n: k.blink[0] });
    return;
  }
  if (D > attackRange(f, k.hit[1])) {
    move(battle, f, dir);
    return;
  }
  if (battle.time < f.atkT) return;
  const inst = () => a.B.bracers && ++f.n % EFFECTS.bmbr === 0;
  if (isReady(battle, f, 'big') && payMana(battle, f, k.big[3])) {
    startCooldown(battle, f, 'big', k.big[1]);
    const go = () => {
        strike(battle, f, k.big[2], k.big[0], { k: 'big' });
      },
      ct = inst() ? 0 : castTime(battle, f, k.big[4], a.v.cs);
    f.cast = { t: battle.time + ct, n: k.big[0], f: go };
    f.atkT = battle.time + ct + 0.1;
    return;
  }
  const w = a.wp < 0 ? 2 : a.wp,
    nm = STAFF_SPELLS[w],
    ct = inst() ? 0.05 : 1 / attackRate(battle, f);
  if (payMana(battle, f, (k.hit[3] / a.sp) * 0.7)) {
    f.cast = {
      t: battle.time + ct,
      n: nm,
      f: () => {
        f.balls++;
        let b = a.wp === 2 ? [EFFECTS.m2v / 100, EFFECTS.m2v / 100] : [1];
        if (a.B.head && w === 2) b = [...b, b[0]];
        const met = a.tr && f.balls % EFFECTS.tmn === 0 ? EFFECTS.tmv : 1;
        for (const q of b)
          strike(battle, f, (k.hit[2] / a.sp) * q * met, nm, { k: met > 1 ? 'big' : 'ball' });
      },
    };
    f.atkT = battle.time + ct;
  } else if (D > 12 || e.d.c !== 'w') {
    f.cast = {
      t: battle.time + 0.8,
      n: 'Удар посохом',
      f: () => strike(battle, f, 0.35, 'Искра', { k: 'ball' }),
    };
    f.atkT = battle.time + 0.8;
  } else {
    f.cast = { t: battle.time + 0.8, n: 'Искра', f: () => strike(battle, f, 0.35, 'Искра', { k: 'ball' }) };
    f.atkT = battle.time + 0.8;
  }
}
