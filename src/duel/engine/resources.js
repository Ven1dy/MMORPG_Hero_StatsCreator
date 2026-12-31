/**
 * Мана, перезарядка, скорость и дальность атаки, бег.
 */
import { capped } from '../../character/data/caps.js';
import { EFFECTS, GAME } from '../../character/data/game.js';
import { clamp } from '../../core/math.js';
import { speedBonus, useSkill } from './specials.js';
import { STEP } from './step.js';

export function manaCost(battle, f, k) {
  return (
    k *
    f.d.unit *
    (1 - capped('cost', f.d.v.cost) / 100) *
    (f.d.c === 'm' && f.d.S(1, 4) && f.mp > f.d.mpM / 2 ? EFFECTS.tm1c : 1)
  );
}

/* Заплатить маной. false - не хватило, умение не сработает */
export function payMana(battle, f, k) {
  const c = manaCost(battle, f, k);
  if (f.mp < c) return false;
  f.mp -= c;
  return true;
}

export function isReady(battle, f, k) {
  return (f.cd[k] || 0) <= battle.time;
}

/* Умение применено: перезарядка и свойства, которые ждут умения */
export function startCooldown(battle, f, k, s) {
  f.cd[k] =
    battle.random() * 100 < f.d.v.ign
      ? battle.time + 0.5
      : battle.time + s * (1 - capped('cdr', f.d.v.cdr) / 100);
  useSkill(battle, f);
}

/* Ударов или заклинаний в секунду */
export function attackRate(battle, f) {
  return (
    ((f.d.sp * (f.d.c === 'm' ? f.d.v.cs : f.d.v.as)) / 100) *
    (1 + (f.rageT > battle.time ? (f.rage * EFFECTS.s1v) / 100 : 0) + speedBonus(battle, f))
  );
}

/* Секунд на подготовку умения. s - число из умения, speed - скорость атаки или чтения, % */
export const castTime = (battle, f, s, speed) => (s * 100) / speed / (1 + speedBonus(battle, f));
/* Когда можно бить снова. Удар выпадает на шаг боя чуть позже срока: этот остаток идет в счет следующей паузы */
export function nextAttack(battle, f, pause) {
  const late = battle.time - f.atkT;
  return (late >= 0 && late < STEP ? f.atkT : battle.time) + pause;
}

/* Откуда достают стрелы и заклинания. m - дальность из умения */
export const attackRange = (f, m) => m * (1 + f.d.v.rng / 100);

/* Шаг в сторону dir. m - доля обычной скорости */
export function move(battle, f, dir, m) {
  if (f.root > battle.time) return;
  const slowed = f.slowT > battle.time ? f.slow : 0,
    s = ((GAME.RUN * f.d.v.ms) / 100) * (1 - slowed) * (m ?? 1) * STEP;
  f.x = clamp(f.x + dir * s, -12, 32);
  f.run = 1;
}
