/**
 * Как дерется маг: волна и телепорт вблизи, метеорит и шары издалека.
 */
import { EFFECTS } from '../../../character/data/game.js';
import { clamp } from '../../../core/math.js';
import { distance, enemyOf, logEvent } from '../battle-log.js';
import { stun } from '../control.js';
import {
  attackRange,
  attackRate,
  castTime,
  isReady,
  manaCost,
  move,
  nextAttack,
  payMana,
  startCooldown,
} from '../resources.js';
import { SKILLS, STAFF_SPELLS } from '../skills.js';
import { strike } from '../strike.js';

/* Воин подойдет вплотную, и тогда спасает только волна. Хватит ли маны на умение ценой cost,
   следующую волну и огненные шары до нее */
function canSpare(battle, f, cost) {
  if (enemyOf(battle, f).d.c !== 'w') return true;
  const k = SKILLS.m,
    wait = Math.max(0, (f.cd.nova || 0) - battle.time),
    balls = Math.ceil(wait * attackRate(battle, f)) * (k.hit[3] / f.d.sp) * 0.7;
  return f.mp >= manaCost(battle, f, cost + k.nova[3] + balls);
}

/* Рывок воина оглушит раньше, чем закончится чтение длиной ct секунд */
function dashWillStop(battle, f, ct) {
  const e = enemyOf(battle, f),
    end = battle.time + ct;
  return (
    e.d.c === 'w' &&
    e.stun < end &&
    distance(battle) > SKILLS.w.hit[1] + 1 &&
    (e.cd.dash || 0) < end &&
    f.noctl <= battle.time
  );
}

export function actMage(battle, f) {
  const e = enemyOf(battle, f),
    a = f.d,
    D = distance(battle),
    dir = Math.sign(e.x - f.x) || 1,
    k = SKILLS.m,
    /* Око пустоты: доплатил маной - получил урон, даже если к попаданию маны уже меньше половины */
    rich = f.mp > a.mpM / 2;
  if (D < 6 && isReady(battle, f, 'nova') && payMana(battle, f, k.nova[3])) {
    startCooldown(battle, f, 'nova', k.nova[1]);
    for (const part of a.S(0, 6) ? [1, EFFECTS.tm0v / 100] : [1])
      if (strike(battle, f, k.nova[2] * part, k.nova[0], { ice: 1, k: 'nova', rich }))
        stun(battle, e, k.nova[4], k.nova[0], 1);
    f.atkT = battle.time + 0.4;
    return;
  }
  if (D < 6 && isReady(battle, f, 'blink') && canSpare(battle, f, k.blink[3]) && payMana(battle, f, k.blink[3])) {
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
  const read = castTime(battle, f, k.big[4], a.v.cs);
  if (
    isReady(battle, f, 'big') &&
    !dashWillStop(battle, f, read) &&
    canSpare(battle, f, k.big[3]) &&
    payMana(battle, f, k.big[3])
  ) {
    startCooldown(battle, f, 'big', k.big[1]);
    const go = () => {
        strike(battle, f, k.big[2], k.big[0], { k: 'big', rich });
      },
      ct = inst() ? 0 : read;
    f.cast = { t: battle.time + ct, n: k.big[0], f: go };
    f.atkT = battle.time + ct + 0.1;
    return;
  }
  const w = a.wp < 0 ? 2 : a.wp,
    nm = STAFF_SPELLS[w],
    ct = inst() ? 0.05 : 1 / attackRate(battle, f);
  if (payMana(battle, f, (k.hit[3] / a.sp) * 0.7)) {
    f.atkT = nextAttack(battle, f, ct);
    f.cast = {
      t: f.atkT,
      n: nm,
      f: () => {
        f.balls++;
        const b = a.wp === 2 ? [EFFECTS.m2v / 100, EFFECTS.m2v / 100] : [1];
        const met = a.tr && f.balls % EFFECTS.tmn === 0 ? EFFECTS.tmv : 1;
        const shoot = (q, n) => strike(battle, f, (k.hit[2] / a.sp) * q * met, n, { k: met > 1 ? 'big' : 'ball', rich });
        for (const q of b) shoot(q, nm);
        if (a.B.head) shoot((b[0] * EFFECTS.bmhe) / 100, STAFF_SPELLS[2]);
      },
    };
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
