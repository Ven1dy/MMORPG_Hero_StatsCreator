/**
 * Как дерется лучник: держит дистанцию, целится, стреляет.
 */
import { EFFECTS } from '../../../character/data/game.js';
import { clamp } from '../../../core/math.js';
import { distance, enemyOf, logEvent } from '../battle-log.js';
import { controlTime, slow } from '../control.js';
import { dotDamage } from '../on-hit.js';
import { attackRange, attackRate, castTime, isReady, move, nextAttack, payMana, startCooldown } from '../resources.js';
import { SKILLS } from '../skills.js';
import { ignoresControl } from '../specials.js';
import { strike } from '../strike.js';

/* Успеет ли воин рывком сорвать умение, которое читается seconds секунд */
function dashCanInterrupt(battle, f, e, seconds) {
  if (e.d.c !== 'w' || distance(battle) <= SKILLS.w.hit[1] + 1) return false;
  const end = battle.time + seconds,
    ready = e.dash2 ? 0 : e.cd.dash || 0;
  return Math.max(ready, e.root, e.stun, f.noctl || 0) < end;
}

export function actArcher(battle, f) {
  const e = enemyOf(battle, f),
    a = f.d,
    D = distance(battle),
    dir = Math.sign(e.x - f.x) || 1,
    k = SKILLS.a;
  if (D < 6 && isReady(battle, f, 'back') && f.root <= battle.time && payMana(battle, f, k.back[5])) {
    startCooldown(battle, f, 'back', k.back[1]);
    let to = f.x - dir * k.back[2];
    if (to < -12 || to > 32) to = f.x + dir * (k.back[2] + 3);
    f.x = clamp(to, -12, 32);
    slow(battle, e, k.back[3], k.back[4]);
    if (a.B.legs && !ignoresControl(battle, e))
      e.stun = Math.max(e.stun, battle.time + controlTime(f, EFFECTS.bale));
    logEvent(battle, f, 'jump', 0, { n: k.back[0] });
    f.atkT = Math.max(f.atkT, battle.time + 0.35);
    return;
  }
  if (D > attackRange(f, k.hit[1])) {
    move(battle, f, dir);
    return;
  }
  if (a.S(2, 5) && D < 20) move(battle, f, f.x - dir * 2 > -12 && f.x - dir * 2 < 32 ? -dir : 0, EFFECTS.ta2k / 100);
  if (a.S(0, 6) && battle.time >= f.treeT) {
    f.treeT = battle.time + EFFECTS.ta0e;
    const held = !ignoresControl(battle, e);
    if (held) e.root = battle.time + controlTime(f, EFFECTS.ta0t);
    e.pois.push({ t: battle.time + 4, grove: 1, d: dotDamage(a, (a.atk * EFFECTS.ta0p) / 100), raw: 1 });
    if (held) logEvent(battle, f, 'ctl', 2, { n: 'Живая чаща' });
  }
  const read = castTime(battle, f, k.aim[4], a.v.as);
  if (
    isReady(battle, f, 'aim') &&
    battle.time >= f.atkT - 0.1 &&
    !dashCanInterrupt(battle, f, e, read) &&
    payMana(battle, f, k.aim[3])
  ) {
    startCooldown(battle, f, 'aim', k.aim[1]);
    f.atkT = battle.time + read + 0.25;
    f.cast = {
      t: battle.time + read,
      n: k.aim[0],
      f: () => {
        if (a.B.bracers)
          for (let i = 0; i < 3; i++)
            strike(battle, f, (k.aim[2] * EFFECTS.babr) / 100, k.aim[0], { k: 'aim' });
        else strike(battle, f, k.aim[2], k.aim[0], { k: 'aim' });
      },
    };
    return;
  }
  if (battle.time >= f.atkT) {
    f.n++;
    strike(battle, f, k.hit[2] / a.sp, k.hit[0]);
    if (a.tr && f.n % EFFECTS.tan === 0)
      strike(battle, f, EFFECTS.tav / 100, 'Огненный дракон', { sure: 1, k: 'aim' });
    if (a.S(2, 5) && f.n % EFFECTS.ta2n === 0 && e.root <= battle.time) {
      e.x = clamp(e.x + dir * EFFECTS.ta2m, -12, 32);
    }
    f.atkT = nextAttack(battle, f, 1 / attackRate(battle, f));
  }
}
