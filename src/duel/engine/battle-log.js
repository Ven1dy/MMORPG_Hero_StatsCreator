/**
 * Журнал боя и простые вопросы: кто враг, какая дистанция.
 */

/* Запись в журнал боя: по нему арена рисует удары, числа и подписи */
export function logEvent(battle, f, k, v, x) {
  if (battle.log) battle.log.push({ t: battle.time, i: f.i, k, v, ...x });
}

export function enemyOf(battle, f) {
  return battle.fighters[1 - f.i];
}

export function distance(battle) {
  return Math.abs(battle.fighters[0].x - battle.fighters[1].x);
}
