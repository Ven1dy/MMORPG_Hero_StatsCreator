/**
 * Боец для симулятора: из расчета героя берется только то, что нужно в бою.
 */
import { EFFECTS, GAME } from '../../character/data/game.js';
import { halfDamageDefense } from '../../character/rules/calc.js';
import { startShield } from './specials-health.js';
import { newSpecials } from './specials.js';

/* боец: данные из вкладки «Герой» и ручки баланса */
export function makeFighter(R, by) {
  const v = R.v,
    sp = R.src.wsp?.[0]?.[1] || 1,
    wp = R.items.find(x => x.s === 'weapon')?.imm ? by.wp : -1,
    B = {};
  for (const it of R.items) if (it.kind?.startsWith('Босс')) B[it.s] = 1;
  const S = (i, n) => (R.cnt[i] || 0) >= n;
  return {
    c: R.c,
    R,
    v,
    sp,
    wp,
    B,
    tr: R.tr >= 3,
    S,
    /* особые свойства вещей { id: число }; sp выше - скорость оружия */
    sx: R.sx ?? {},
    hpM: R.hp,
    mpM: R.mp,
    atk: R.atk,
    pd: R.pd,
    md: R.md,
    K: halfDamageDefense(R.l),
    unit: 45 + R.l * 6.6 * (1 + R.items[0].q * 0.06),
  };
}

/* Боец в начале боя */
export const newFighter = (d, i, random) => ({
  d,
  i,
  hp: d.hpM,
  mp: d.mpM,
  x: i ? GAME.GAP : 0,
  sh: startShield(d),
  sx: newSpecials(),
  cd: {},
  atkT: 0.3 + random() * 0.3,
  cast: null,
  stun: 0,
  slowT: 0,
  slow: 0,
  root: 0,
  inv: 0,
  imm: 0,
  noctl: 0,
  g: 0,
  pois: [],
  burn: 0,
  burnD: 0,
  arm: 0,
  n: 0,
  hits: 0,
  balls: 0,
  rage: 0,
  rageT: 0,
  store: 0,
  first: 1,
  shad: 0,
  used: 0,
  shT: 5,
  treeT: EFFECTS.ta0e,
  runR: 0,
  tick: 10,
  st: { dmg: {}, heal: 0, reg: 0, miss: 0, blk: 0, par: 0, hit: 0, crit: 0, ctl: 0, pt: 0 },
});
