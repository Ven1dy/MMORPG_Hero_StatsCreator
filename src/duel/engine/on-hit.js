/**
 * Эффекты после попадания.
 */
import { EFFECTS } from '../../character/data/game.js';
import { buffTime, slow, stun } from './control.js';
import { heal } from './health.js';

/* Урон со временем: яд и огонь. fromHit - считается от готового удара, урон по игрокам в нем уже есть */
export const dotDamage = (a, v, fromHit) =>
  v * (1 + a.v.dot / 100) * (fromHit ? 1 : 1 + a.v.pvp / 100);

/* Что срабатывает после попадания: фишки оружия, сетов и имморталок */
export function onHit(battle, f, e, v, cr, x) {
  const a = f.d,
    mag = a.c === 'm';
  if (cr) {
    if (a.c === 'w' && a.wp === 1) heal(battle, f, (v * EFFECTS.w1v) / 100);
    if (a.c === 'w' && a.S(1, 4)) {
      f.rage = battle.time > f.rageT ? 1 : Math.min(EFFECTS.s1n, f.rage + 1);
      f.rageT = battle.time + buffTime(f, EFFECTS.s1t);
    }
    if (a.c === 'a' && a.B.hands) {
      f.burnD = dotDamage(a, (a.atk * EFFECTS.baha) / 400);
      e.burn = battle.time + 4;
      e.burnBy = 'Огонь дракона';
    }
  }
  if (a.c === 'a' && a.wp === 0) {
    e.pois = e.pois.filter(z => z.t > battle.time).slice(-2);
    e.pois.push({ t: battle.time + EFFECTS.a0t, d: dotDamage(a, (v * EFFECTS.a0v) / 100 / EFFECTS.a0t, 1) });
  }
  if (a.c === 'a' && a.wp === 4) e.arm = Math.min(EFFECTS.a4m, e.arm + EFFECTS.a4v);
  if (a.c === 'w' && a.wp === 4) {
    slow(battle, e, EFFECTS.w4s / 100, 2);
    if (++f.hits % EFFECTS.w4n === 0) stun(battle, e, EFFECTS.w4t, 'Ледяной плен', 1);
  }
  if (mag && a.S(2, 5) && !x.ice) {
    f.burnD = dotDamage(a, (a.atk * EFFECTS.tm2v) / 100);
    e.burn = battle.time + 3;
    e.burnBy = 'Горящая земля';
  }
}
