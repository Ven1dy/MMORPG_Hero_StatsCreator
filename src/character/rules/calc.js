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
const RANGE_FACTOR = { w: [0.9, 1], a: [1, 1.25], m: [1, 1.35] };

/* сколько защиты режет ровно половину урона */
export const halfDamageDefense = l => (GAME.KD * (22 * l + 40)) / 1140;

/* Бонусы сетов и набора с боссов: [имя, порог, текст, числа]. cnt - вещей каждого сета, tr - частей набора */
export const setBonuses = (c, cnt, tr) =>
  [...Object.keys(cnt).map(k => [SETS[c][k][0], SETS[c][k][5], cnt[k]]), [...BOSS_TRIO[c], tr]].flatMap(([name, b, n]) =>
    Object.keys(b)
      .filter(k => n >= k)
      .map(k => [name, +k, ...b[k]]),
  );

/* Основная характеристика: очки уровня и вещей, к ним «Все основные» числом, потом процентом. Чужих классу она не дает */
export const mainPoints = (c, id, points, sum) =>
  id in CLASSES[c].s ? (points + sum('all')) * (1 + sum('alp') / 100) : points;

/* Здоровье, мана, урон и защита по суммам. Нужны R.c, R.l и R.t, sum(код) - сколько набрано */
export function fillMain(R, sum) {
  const { t } = R,
    X = CLASSES[R.c];
  R.hp = Math.round(((t.vit * GAME.HPV + sum('hpf')) * (1 + sum('hp') / 100) * X.k.hp) / 100);
  R.mp = Math.round((t.spi * GAME.MPS + sum('mpf')) * (1 + sum('mpp') / 100));
  /* % запаса за одно восстановление */
  const tick = (REGEN_TICK * 100) / (GAME.FULL * 60);
  R.hpr = tick * (1 + sum('rgn') / 100);
  R.mpr = tick * (1 + (sum('rgn') + sum('mpr')) / 100);
  R.atk = Math.round(((sum('atk') + sum('dmf') + t[X.main]) * (1 + sum('dmg') / 100) * X.k.dmg) / 100);
  R.pd = Math.round(((sum('pd') + sum('pdf') + t.vit * GAME.VPD) * (1 + sum('pdp') / 100) * X.k.def) / 100);
  R.md = Math.round(((sum('md') + sum('mdf') + t.spi * GAME.SMD) * (1 + sum('mdp') / 100) * X.k.def) / 100);
  const K = halfDamageDefense(R.l);
  R.pdr = (R.pd / (R.pd + K)) * 100;
  R.mdr = (R.md / (R.md + K)) * 100;
}

/* Доп. характеристика героя: у каждого есть база, к ней прибавляется набранное */
export const secondaryBase = (c, id) =>
  (BASE_STATS[id] || 0) + (id === 'par' && c === 'w' ? BASE_EVASION.par : id === 'eva' ? BASE_EVASION[c] : 0);

export function calcHero(c, race, l, qf, by = hero.by[c]) {
  const lv = levelStats(c, race, l),
    R = { c, l, lv, gear: { str: 0, agi: 0, int: 0, vit: 0, spi: 0 }, src: {}, items: [], pow: 0, bon: [], sx: {} },
    /* откуда набралась характеристика: [источник, число, слот вещи, порог сета] */
    add = (id, v, from, slot, n) => {
      (R.src[id] ??= []).push([from, v, slot, n]);
    };
  for (const s of slotsFor(c)) {
    const it = buildItem(c, s, l, qf(s), by);
    R.items.push(it);
    if (!it.dur && by === hero.by[c] && c === hero.cls && l === hero.lv) continue;
    R.pow += it.pow;
    if (it.sx) R.sx[it.sx.id] = it.sx.v;
    for (const k in it.a) {
      R.gear[k] += it.a[k];
      add(k, it.a[k], it.sn, s);
    }
    for (const [id, , v] of it.base) add(id, v, it.sn, s);
    for (const [id, v] of it.sec) add(id, v, it.sn, s);
  }
  R.cnt = {};
  for (const it of R.items) if (it.set !== undefined && it.dur) R.cnt[it.set] = (R.cnt[it.set] || 0) + 1;
  R.tr = R.items.filter(x => x.trio && x.dur).length;
  for (const [name, n, text, stats] of setBonuses(c, R.cnt, R.tr)) {
    R.bon.push([name, n, text]);
    for (const id in stats) add(id, stats[id], 'Сет: ' + name, null, n);
  }
  for (const id in RACES[race][2][c][1])
    add(id, RACES[race][2][c][1][id], 'Раса: ' + RACES[race][0].toLowerCase());
  const sum = id => (R.src[id] || []).reduce((a, x) => a + x[1], 0);
  R.t = Object.fromEntries(Object.keys(STATS).map(k => [k, mainPoints(c, k, (lv[k] || 0) + R.gear[k], sum)]));
  R.sum = sum;
  fillMain(R, sum);
  R.v = Object.fromEntries(Object.keys(SECONDARY).map(id => [id, secondaryBase(c, id) + sum(id)]));
  /* грубая оценка для баланса: урон в секунду и сколько урона выдержит */
  const V0 = R.v,
    speed = c === 'm' ? V0.cs : V0.as,
    crits = Math.min(100, V0.cr) / 100;
  R.dps =
    ((((R.atk * (1 + V0.el / 100) + sum('gd')) * speed) / 100) * (1 + crits * (V0.cd / 100 - 1) * (1 + V0.exe / 100)) +
      (crits * V0.cdf * (1 + V0.exe / 100) * speed) / 100) *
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
