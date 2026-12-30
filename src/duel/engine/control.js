/**
 * Контроль: оглушение, заморозка, замедление.
 */
import { enemyOf, logEvent } from './battle-log.js';

/* Оглушение или заморозка. После него 4 секунды защиты от нового контроля */
export function stun(battle, e, s, n, ice) {
  if (e.imm > battle.time || e.noctl > battle.time) return;
  s *= 1 - Math.min(75, e.d.v.stn) / 100;
  e.stun = Math.max(e.stun, battle.time + s);
  e.noctl = battle.time + s + 4;
  e.cast = null;
  e.st.ctl += s;
  if (ice) e.ice = battle.time + s;
  logEvent(battle, enemyOf(battle, e), 'ctl', s, { n });
}

export function slow(battle, e, p, s) {
  p *= 1 - Math.min(75, e.d.v.stn) / 100;
  if (battle.time > e.slowT || p >= e.slow) e.slow = p;
  e.slowT = battle.time + s;
}
