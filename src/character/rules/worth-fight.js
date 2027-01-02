/**
 * Средний обмен ударами героя и цели: сколько урона в секунду он наносит и получает.
 * Удар считается как в src/duel/engine/strike.js, но в среднем, без случая, бега и маны.
 */
import { capped } from '../data/caps.js';
import { EFFECTS, GAME } from '../data/game.js';
import { WEAPONS } from '../data/weapons.js';
import { halfDamageDefense } from './calc.js';
import { SKILLS } from '../../duel/engine/skills.js';

/* Цели. def - какую долю урона режет их защита, kill - за сколько секунд цель убила бы героя без лечения */
export const TARGETS = {
  player: { n: 'Игрок', d: 'такой же герой, как твой' },
  mob: { n: 'Монстр', d: 'обычный монстр твоего уровня', def: 0.3, kill: 40 },
  boss: { n: 'Босс', d: 'босс твоего уровня', def: 0.4, kill: 20 },
};

const RESISTS = ['rfi', 'ric', 'rli', 'rna', 'rlt', 'rdk'];

/* по герою бьют оружием и магией поровну, врукопашную - каждый третий удар игрока и половина ударов монстров */
const MAGIC_SHARE = 0.5;
const MELEE_SHARE = { player: 1 / 3, mob: 0.5, boss: 0.5 };

const part = (v, id) => capped(id, v[id]) / 100;

const between = (v, a, b) => Math.max(a, Math.min(b, v));

/* Против кого считаем. Цель не меняется, когда герою примеряют характеристику.
   time - сколько секунд он простоял бы без лечения: за это время прибавляется вампиризм и другое лечение */
export function foeFor(R, target) {
  const K = halfDamageDefense(R.l);
  if (target === 'player') {
    const same = { target, K, c: R.c, v: R.v, pd: R.pd, md: R.md, R };
    same.time = R.hp / damageFrom(R, same)[1];
    return same;
  }
  const T = TARGETS[target],
    v = Object.fromEntries(Object.keys(R.v).map(id => [id, 0])),
    def = (K * T.def) / (1 - T.def),
    foe = { target, K, c: '', v: { ...v, acc: 95, cr: 5, cd: 150 }, pd: def, md: def, in: 1, time: T.kill };
  /* удар подобран так, чтобы после защиты героя запас здоровья кончился ровно за kill секунд */
  foe.in = R.hp / T.kill / damageFrom(R, foe)[1];
  return foe;
}

/* Сколько снарядов вылетает за удар и доля урона каждого: посох и венец мага */
function volley(R) {
  const item = s => R.items.find(x => x.s === s),
    fire = item('weapon')?.n === WEAPONS.m[2][0],
    share = fire ? EFFECTS.m2v / 100 : 1;
  if (R.c !== 'm') return [1, 1];
  const plain = !item('weapon')?.imm;
  return [(fire ? 2 : 1) + (item('head')?.kind?.startsWith('Босс') && (fire || plain) ? 1 : 0), share];
}

/* Доли урона и число ударов в секунду: обычные удары и умения с учетом перезарядки */
function rhythm(R) {
  const v = R.v,
    k = SKILLS[R.c],
    speed = (R.c === 'm' ? v.cs : v.as) / 100,
    sp = R.src.wsp?.[0]?.[1] || 1,
    [balls, share] = volley(R),
    skills = {
      w: () => [[k.heavy[2], k.heavy[1], 0.7 / (sp * speed)]],
      a: () => [[k.aim[2], k.aim[1], k.aim[4] / speed + 0.25]],
      m: () => [[k.big[2], k.big[1], k.big[4] / speed + 0.1]],
    }[R.c]();
  let busy = 0,
    mul = 0,
    hits = 0;
  for (const [damage, cooldown, time] of skills) {
    const wait = cooldown * (1 - part(v, 'cdr')) * (1 - v.ign / 100) + time,
      n = 1 / wait;
    busy += n * time;
    mul += n * damage * (1 + v.skd / 100);
    hits += n;
  }
  const free = Math.max(0, 1 - busy) * speed;
  return { mul: mul + free * k.hit[2] * balls * share, hits: hits + free * sp * balls };
}

/* Во сколько раз криты A поднимают урон по D */
function critFactor(A, D) {
  const p = part(A, 'cr') * (1 - part(D, 'res')),
    size = 1 + (A.cd / 100 - 1) * (1 - part(D, 'cdres'));
  return 1 + p * (size * (1 + A.exe / 100) - 1);
}

const hitChance = (A, D) => between(A.acc - capped('eva', D.eva), 20, 100) / 100;

/* Какую часть урона пропускает защита def при пробивании pen */
const defFactor = (def, pen, K) => 1 - (def * (1 - pen)) / (def * (1 - pen) + K);

/* Блок D в среднем, когда бьет A */
const blockFactor = (D, A) => 1 - part(D, 'blk') * (1 - part(A, 'sbc')) * Math.min(1, (GAME.BLK + capped('blp', D.blp)) / 100);

const resistFactor = D => 1 - RESISTS.reduce((a, id) => a + part(D, id), 0) / RESISTS.length;

/* Урон героя по цели: [в секунду, попаданий в секунду] */
export function damageTo(R, foe) {
  const A = R.v,
    D = foe.v,
    mag = R.c === 'm',
    pvp = foe.target === 'player',
    { mul, hits } = rhythm(R),
    land = hitChance(A, D) * (R.c === 'w' && foe.c === 'w' ? 1 - part(D, 'par') : 1) * (1 + A.dbl / 100),
    scale = pvp ? GAME.PVP / 100 : 1,
    bonus = pvp ? A.pvp : A.pve + (foe.target === 'boss' ? A.boss : 0);
  let v = R.atk * mul * critFactor(A, D);
  v *= defFactor(mag ? foe.md : foe.pd, part(A, mag ? 'mpen' : 'pen'), foe.K);
  if (mag) v *= (1 + A.el / 100) * resistFactor(D);
  if (pvp) v *= 1 - part(D, 'tgh');
  if (foe.c === 'w') v *= blockFactor(D, A);
  return [(v + A.gd * hits) * (1 + bonus / 100) * scale * land * (1 - part(D, 'dmr')), hits * land];
}

/* Урон цели до защиты героя и то, что от него остается, в секунду */
export function damageFrom(R, foe) {
  const A = foe.v,
    D = R.v,
    pvp = foe.target === 'player',
    war = R.c === 'w',
    beat = pvp ? rhythm(foe.R) : { hits: 0 },
    scale = pvp ? GAME.PVP / 100 : 1,
    rage = pvp ? 1 + A.pvp / 100 : 1,
    raw = pvp ? foe.R.atk * beat.mul * scale * rage : foe.in,
    pen = pvp ? Math.max(part(A, 'pen'), part(A, 'mpen')) : 0;
  let keep =
    (1 - MAGIC_SHARE) * defFactor(R.pd, pen, foe.K) +
    MAGIC_SHARE * defFactor(R.md, pen, foe.K) * resistFactor(D);
  keep *= critFactor(A, D);
  if (pvp) keep *= 1 - part(D, 'tgh');
  if (war) keep *= blockFactor(D, A);
  const land = hitChance(A, D) * (war ? 1 - part(D, 'par') * MELEE_SHARE[foe.target] : 1) * (1 + A.dbl / 100);
  return [raw, (raw * keep + A.gd * beat.hits * scale * rage) * land * (1 - part(D, 'dmr'))];
}
