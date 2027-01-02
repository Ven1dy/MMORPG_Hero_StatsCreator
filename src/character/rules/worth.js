/**
 * Приблизительная оценка героя и польза каждой характеристики: прирост урона и выживания.
 */
import { CAPS, capped } from '../data/caps.js';
import { CLASSES } from '../data/classes.js';
import { GAME, REGEN_TICK } from '../data/game.js';
import { damageFrom, damageTo, foeFor } from './worth-fight.js';

/* Урон в секунду и запас: сколько урона до защиты герой примет, пока жив. Лечение прибавляется к запасу */
export function power(R, target, foe = foeFor(R, target)) {
  const v = R.v,
    [out, hits] = damageTo(R, foe),
    [raw, taken] = damageFrom(R, foe),
    /* лечение от ударов усиливают и исходящее, и входящее, обычное восстановление - только входящее */
    drain = ((out * v.ls) / 100 + v.hph * hits) * (1 + v.hout / 100),
    healing = (drain + (R.hp * R.hpr) / 100 / REGEN_TICK) * (1 + v.heal / 100);
  return {
    dps: out + ((taken * v.thr) / 100) * (1 - capped('dmr', foe.v.dmr) / 100),
    ehp: (raw * (R.hp + healing * foe.time)) / taken,
  };
}

/* Тот же герой, у которого характеристики id больше на x. Работает и для пяти основных */
export function withMore(R, id, x) {
  const X = CLASSES[R.c],
    B = { ...R, v: { ...R.v } },
    hpShare = 1 + R.sum('hp') / 100,
    addHp = n => (B.hp += (n * hpShare * X.k.hp) / 100),
    addAttack = n => (B.atk += (n * (1 + R.sum('dmg') / 100) * X.k.dmg) / 100);
  if (id === X.main || id === 'dmf') addAttack(x);
  else if (id === 'vit') {
    addHp(x * GAME.HPV);
    B.pd += (x * GAME.VPD * X.k.def) / 100;
  } else if (id === 'spi') B.md += (x * GAME.SMD * X.k.def) / 100;
  else if (id === 'hpf') addHp(x);
  else if (id === 'hp') B.hp *= 1 + x / 100 / hpShare;
  if (id === 'rgn') B.hpr *= 1 + x / 100 / (1 + R.sum('rgn') / 100);
  if (id in B.v) B.v[id] += x;
  return B;
}

/* Прирост в процентах: урон, выживание, вместе */
export function gainOf(R, id, x, target) {
  const foe = foeFor(R, target),
    a = power(R, target, foe),
    b = power(withMore(R, id, x), target, foe),
    dps = b.dps / a.dps,
    ehp = b.ehp / a.ehp;
  return { dps: (dps - 1) * 100, ehp: (ehp - 1) * 100, all: (Math.sqrt(dps * ehp) - 1) * 100 };
}

/* Прибавка уже ничего не даст. У меткости предел зависит от уклонения цели */
export function atLimit(R, id, target) {
  if (id === 'acc') return R.v.acc >= 100 + capped('eva', foeFor(R, target).v.eva);
  return id in CAPS && R.v[id] >= CAPS[id];
}
