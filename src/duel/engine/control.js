/**
 * Контроль: оглушение, заморозка, замедление. И сколько длятся контроль и усиления.
 */
import { capped } from '../../character/data/caps.js';
import { enemyOf, logEvent } from './battle-log.js';
import { ignoresControl } from './specials.js';

/* Сколько секунд продержится контроль, который наложил f */
export const controlTime = (f, s) => s * (1 + f.d.v.ctd / 100);

/* Сколько секунд продержится усиление на f */
export const buffTime = (f, s) => s * (1 + f.d.v.bfd / 100);

/* Оглушение или заморозка. После него 4 секунды защиты от нового контроля */
export function stun(battle, e, s, n, ice) {
  if (e.imm > battle.time || e.noctl > battle.time) return;
  if (ignoresControl(battle, e)) return;
  s = controlTime(enemyOf(battle, e), s) * (1 - capped('stn', e.d.v.stn) / 100);
  e.stun = Math.max(e.stun, battle.time + s);
  e.noctl = battle.time + s + 4;
  e.cast = null;
  e.st.ctl += s;
  if (ice) e.ice = battle.time + s;
  logEvent(battle, enemyOf(battle, e), 'ctl', s, { n });
}

export function slow(battle, e, p, s) {
  p *= 1 - capped('stn', e.d.v.stn) / 100;
  if (battle.time > e.slowT || p >= e.slow) e.slow = p;
  e.slowT = battle.time + controlTime(enemyOf(battle, e), s);
}
