/**
 * Расчет героя: сумма вещей, сетов и расы, защита в процентах, урон в секунду.
 */
import { BOSS_TRIO } from '../data/boss-items.js';
import { CLASSES } from '../data/classes.js';
import { BASE_EVASION, GAME, REGEN_TICK } from '../data/game.js';
import { RACES } from '../data/races.js';
import { BASE_STATS, SECONDARY } from '../data/secondary.js';
import { SETS } from '../data/sets.js';
import { STATS } from '../data/stats.js';
import { buildItem } from './item.js';
import { levelStats } from './points.js';
import { hero, slotsFor } from '../state.js';

/* поправка на дистанцию: кто бьет издалека, реже получает урон; воин часть боя бежит к цели */
export const RANGE_FACTOR = { w: [0.9, 1], a: [1, 1.25], m: [1, 1.35] };

/* сколько защиты режет ровно половину урона */
export const halfDamageDefense = l => (GAME.KD * (22 * l + 40)) / 1140;

export function calcHero(c, race, l, qf, by = hero.by[c]) {
  const X = CLASSES[c],
    lv = levelStats(c, race, l),
    R = { c, l, lv, gear: { str: 0, agi: 0, int: 0, vit: 0, spi: 0 }, src: {}, items: [], pow: 0, bon: [] },
    /* откуда набралась характеристика: [источник, число, слот вещи, порог сета] */
    add = (id, v, from, slot, n) => {
      (R.src[id] ??= []).push([from, v, slot, n]);
    };
  for (const s of slotsFor(c)) {
    const it = buildItem(c, s, l, qf(s), by);
    R.items.push(it);
    if (!it.dur && by === hero.by[c] && c === hero.cls && l === hero.lv) continue;
    R.pow += it.pow;
    for (const k in it.a) {
      R.gear[k] += it.a[k];
      add(k, it.a[k], it.sn, s);
    }
    for (const [id, , v] of it.base) add(id, v, it.sn, s);
    for (const [id, v] of it.sec) add(id, v, it.sn, s);
  }
  const cnt = {};
  for (const it of R.items) if (it.set !== undefined && it.dur) cnt[it.set] = (cnt[it.set] || 0) + 1;
  const tr = R.items.filter(x => x.trio && x.dur).length;
  R.cnt = cnt;
  R.tr = tr;
  const apply = (name, b, n) => {
    for (const k in b)
      if (n >= k) {
        R.bon.push([name, +k, b[k][0]]);
        for (const id in b[k][1] || {}) add(id, b[k][1][id], 'Сет: ' + name, null, +k);
      }
  };
  for (const k in cnt) apply(SETS[c][k][0], SETS[c][k][5], cnt[k]);
  apply(BOSS_TRIO[c][0], BOSS_TRIO[c][1], tr);
  for (const id in RACES[race][2][c][1])
    add(id, RACES[race][2][c][1][id], 'Раса: ' + RACES[race][0].toLowerCase());
  const sum = id => (R.src[id] || []).reduce((a, x) => a + x[1], 0),
    tot = k => (lv[k] || 0) + R.gear[k];
  R.t = Object.fromEntries(Object.keys(STATS).map(k => [k, tot(k)]));
  R.sum = sum;
  R.hp = Math.round(((tot('vit') * GAME.HPV + sum('hpf')) * (1 + sum('hp') / 100) * X.k.hp) / 100);
  R.mp = Math.round((tot('spi') * GAME.MPS + sum('mpf')) * (1 + sum('mp') / 100));
  /* % запаса за одно восстановление */
  const tick = (REGEN_TICK * 100) / (GAME.FULL * 60);
  R.hpr = tick * (1 + sum('rgn') / 100);
  R.mpr = tick * (1 + (sum('rgn') + sum('mpr')) / 100);
  R.atk = Math.round(((sum('atk') + sum('dmf') + tot(X.main)) * (1 + sum('dmg') / 100) * X.k.dmg) / 100);
  R.pd = Math.round((sum('pd') * X.k.def) / 100);
  R.md = Math.round((sum('md') * X.k.def) / 100);
  const K = halfDamageDefense(l);
  R.pdr = (R.pd / (R.pd + K)) * 100;
  R.mdr = (R.md / (R.md + K)) * 100;
  const V0 = (R.v = Object.fromEntries(
    Object.keys(SECONDARY).map(id => [
      id,
      (BASE_STATS[id] || 0) +
        (id === 'par' && c === 'w' ? BASE_EVASION.par : id === 'eva' ? BASE_EVASION[c] : 0) +
        sum(id),
    ]),
  ));
  /* грубая оценка для баланса: урон в секунду и сколько урона выдержит */
  R.dps =
    (((R.atk * (1 + V0.el / 100) + sum('gd')) * (c === 'm' ? V0.cs : V0.as)) / 100) *
    (1 + (Math.min(100, V0.cr) / 100) * (V0.cd / 100 - 1) * (1 + V0.exe / 100)) *
    (1 + V0.dbl / 100) *
    RANGE_FACTOR[c][0];
  R.ehp =
    (R.hp /
      (1 - (R.pdr + R.mdr) / 200) /
      (1 - Math.min(60, V0.eva + (c === 'w' ? V0.par + V0.blk * 0.5 : 0)) / 100)) *
    RANGE_FACTOR[c][1];
  R.all = Math.sqrt(R.dps * R.ehp);
  return R;
}
