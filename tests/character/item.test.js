/**
 * Вещь, очки характеристик, качество и прочность: границы и рост.
 */
import { resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { withValue } from '../helpers/temporary.js';
import { CLASS_IDS } from '../../src/character/data/classes.js';
import { GAME } from '../../src/character/data/game.js';
import { RACES } from '../../src/character/data/races.js';
import { SECONDARY, isFlat } from '../../src/character/data/secondary.js';
import { maxDurability, repairCost } from '../../src/character/rules/durability.js';
import { buildItem } from '../../src/character/rules/item.js';
import { itemPoints, levelStats, splitPoints } from '../../src/character/rules/points.js';
import { isEndgame, qualityMultiplier, secondaryCount, secondaryValue } from '../../src/character/rules/quality.js';
import { hero, slotsFor } from '../../src/character/state.js';

const total = o => Object.values(o).reduce((a, b) => a + b, 0);

beforeEach(() => resetHero());

test('очки делятся без остатка и по долям', () => {
  for (let n = 0; n < 300; n++) {
    const o = splitPoints(n, { a: 22, b: 20, c: 8 });
    assert.equal(total(o), n);
    for (const [k, share] of [['a', 0.44], ['b', 0.4], ['c', 0.16]]) assert.ok(Math.abs(o[k] - n * share) < 1, `${n}: ${k} ${o[k]}`);
  }
});

test('очки вещей: остаток округления переходит на следующую вещь, сумма сходится с долями', () => {
  const share = { a: 22, b: 20, c: 8 },
    sizes = [3, 1, 7, 4, 3, 3, 12, 5],
    sum = { a: 0, b: 0, c: 0 };
  let before = 0;
  for (const n of sizes) {
    const o = itemPoints(n, share, before);
    assert.equal(total(o), n);
    for (const k in o) sum[k] += o[k];
    before += n;
    for (const [k, part] of [['a', 0.44], ['b', 0.4], ['c', 0.16]])
      assert.ok(Math.abs(sum[k] - before * part) < 1, `после ${before} очков: ${k} ${sum[k]}`);
  }
});

test('очков за уровень поровну у всех классов и рас', () => {
  for (const c of CLASS_IDS)
    for (const race of RACES.keys())
      for (const l of [1, 2, 27, 50]) assert.equal(total(levelStats(c, race, l)), 50 + 5 * (l - 1), `${c}, раса ${race}, уровень ${l}`);
});

test('качество: множитель, число и размер доп. характеристик', () => {
  assert.equal(qualityMultiplier(0), 1);
  assert.equal(qualityMultiplier(10), 3);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 10].map(secondaryCount), [0, 0, 1, 2, 3, 4, 4, 4]);
  for (const id in SECONDARY) {
    assert.equal(secondaryValue(id, 50, 10), isFlat(id) && id !== 'hph' ? Math.round(SECONDARY[id][1]) : Math.round(SECONDARY[id][1] * 10) / 10, id);
    for (let q = 2; q < 10; q++)
      assert.ok(secondaryValue(id, 50, q + 1) >= secondaryValue(id, 50, q), `${id}, качество ${q}`);
    if (isFlat(id)) assert.ok(secondaryValue(id, 1, 10) < secondaryValue(id, 50, 10), `${id} растет с уровнем`);
    else assert.equal(secondaryValue(id, 1, 7), secondaryValue(id, 50, 7), `${id} не зависит от уровня`);
  }
});

test('эндгейм начинается на 50 уровне с Legendary', () => {
  assert.deepEqual([isEndgame(50, 6), isEndgame(49, 10), isEndgame(50, 5)], [true, false, false]);
});

test('вещи не слабеют с уровнем и качеством', () => {
  for (const c of CLASS_IDS)
    for (const s of slotsFor(c))
      for (const l of [1, 10, 25, 49, 50])
        for (let q = 0; q < 10; q++) {
          const [a, b] = [buildItem(c, s, l, q), buildItem(c, s, l, q + 1)];
          /* На малых уровнях разница легкой вещи меньше единицы и теряется при округлении */
          assert.ok(l < 50 ? b.pow >= a.pow : b.pow > a.pow, `${c} ${s}, уровень ${l}, качество ${q + 1}: сила ${a.pow} -> ${b.pow}`);
          assert.ok(b.sec.length >= a.sec.length);
          assert.ok(buildItem(c, s, l + 1, q).pow >= a.pow, `${c} ${s}, качество ${q}, уровень ${l + 1}`);
        }
});

test('на вещи нет пустых и повторных доп. характеристик', () => {
  for (const c of CLASS_IDS)
    for (const s of slotsFor(c)) {
      const { sec, n, a, base } = buildItem(c, s, 50, 10);
      assert.equal(sec.length, 4, `${c} ${s}`);
      assert.equal(new Set(sec.map(x => x[0])).size, 4, `${c} ${s}`);
      assert.ok(n && !/undefined|NaN/.test(n), `${c} ${s}: ${n}`);
      for (const v of [...sec.map(x => x[1]), ...Object.values(a), ...base.map(x => x[2])]) assert.ok(v >= 0 && Number.isFinite(v));
    }
});

test('двуручное оружие дает в полтора раза больше урона, чем меч того же уровня', () => {
  const atk = c => buildItem(c, 'weapon', 50, 0).base.find(x => x[0] === 'atk')[2];
  assert.equal(atk('w'), 54);
  assert.equal(atk('a'), 81);
  assert.equal(atk('m'), 81);
});

test('прочность: запас, потеря за смерть, цена починки', () => {
  assert.equal(maxDurability(50, 7), 160);
  for (let q = 0; q < 10; q++) assert.ok(maxDurability(30, q + 1) > maxDurability(30, q));
  hero.dead = 2;
  const it = buildItem('w', 'head', 50, 7);
  assert.equal(it.dur, it.dm - 2 * GAME.DEATH);
  assert.equal(it.fix, 2 * repairCost(50, 7, 1));
  withValue(hero, 'dead', 999, () => assert.equal(buildItem('w', 'head', 50, 7).dur, 0));
  assert.deepEqual([repairCost(50, 7, 1), repairCost(20, 0, 1), repairCost(20, 0, 0.5)], [65, 12, 6]);
  assert.equal(repairCost(1, 0, 0.1), 1, 'починка не бывает бесплатной');
});

test('здоровье за удар растет с уровнем: на 10 уровне строка в несколько раз меньше, чем на 50', () => {
  assert.ok(secondaryValue('hph', 50, 3) > 3 * secondaryValue('hph', 10, 3));
  assert.ok(secondaryValue('hph', 10, 3) > 0);
});
