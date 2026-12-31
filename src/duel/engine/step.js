/**
 * Один шаг боя для обоих бойцов.
 */
import { capped } from '../../character/data/caps.js';
import { EFFECTS } from '../../character/data/game.js';
import { chooseAction } from './ai/index.js';
import { enemyOf, logEvent } from './battle-log.js';
import { heal, shieldPower, takeDamage } from './health.js';
import { damageTaken, stepSpecials } from './specials-health.js';

/* Шаг времени боя, секунд */
export const STEP = 0.05;

/* Один шаг бойца: яд и огонь, восстановление, особенности вещей, действие */
export function stepFighter(battle, f) {
  const e = enemyOf(battle, f);
  if (f.hp <= 0) return;
  f.pois = f.pois.filter(z => z.t > battle.time);
  let d = 0;
  for (const z of f.pois) d += z.d * STEP * (z.raw ? damageTaken(battle, f) : 1);
  if (d) {
    f.pa = (f.pa || 0) + d * (1 - capped('rna', f.d.v.rna) / 100);
  }
  if (f.burn > battle.time)
    f.ba = (f.ba || 0) + e.burnD * STEP * (1 - capped('rfi', f.d.v.rfi) / 100);
  if (Math.floor(battle.time) !== Math.floor(battle.time - STEP)) {
    if (f.pa) {
      takeDamage(battle, f, f.pa, e, 'Яд', { x: 'dot' });
      f.pa = 0;
    }
    if (f.ba) {
      takeDamage(battle, f, f.ba, e, f.burnBy || 'Огонь', { x: 'dot' });
      f.ba = 0;
    }
    if (f.hp <= 0) return;
  }
  if (battle.time >= f.tick) {
    f.tick += 10;
    {
      heal(battle, f, (f.d.hpM * f.d.R.hpr) / 100, 'reg');
      const g = (f.d.mpM * f.d.R.mpr) / 100,
        over = f.mp + g - f.d.mpM;
      f.mp = Math.min(f.d.mpM, f.mp + g);
      if (over > 0 && f.d.c === 'm' && f.d.wp === 4)
        f.sh = Math.max(
          f.sh,
          Math.min(((f.d.hpM * EFFECTS.m4v) / 100) * shieldPower(f), f.sh + over * shieldPower(f)),
        );
    }
  }
  if (f.d.c === 'w' && f.d.B.feet && f.run) {
    f.runR += STEP;
    if (f.runR >= 1) {
      f.runR = 0;
      heal(battle, f, (((f.d.hpM * f.d.R.hpr) / 100) * EFFECTS.bwfe) / 10, 'reg');
    }
  }
  if (f.d.c === 'w' && f.d.wp === 0 && battle.time >= f.shT) {
    f.shT = battle.time + EFFECTS.w0e;
    f.sh = Math.max(f.sh, ((f.d.hpM * EFFECTS.w0v) / 100) * shieldPower(f));
    logEvent(battle, f, 'buff', 0, { n: 'Львиный рык' });
  }
  stepSpecials(battle, f);
  if (f.stun > battle.time) {
    f.run = 0;
    return;
  }
  chooseAction(battle, f);
}

/* Шаг боя: порядок ходов каждый раз случайный, чтобы никто не бил первым всегда */
export function tick(battle) {
  battle.time += STEP;
  const ord = battle.random() < 0.5 ? [0, 1] : [1, 0];
  for (const i of ord) stepFighter(battle, battle.fighters[i]);
}

/* Кадр для арены: место, здоровье, мана, щит, контроль, бег, защита, чтение, невидимость */
export function snapshot(battle) {
  return battle.fighters.map(f => [
    f.x,
    Math.max(0, f.hp),
    f.mp,
    f.sh,
    f.stun > battle.time ? (f.ice >= f.stun ? 2 : 1) : 0,
    f.run,
    f.g > battle.time ? 1 : 0,
    f.cast ? 1 : 0,
    f.inv > battle.time ? 1 : 0,
  ]);
}
