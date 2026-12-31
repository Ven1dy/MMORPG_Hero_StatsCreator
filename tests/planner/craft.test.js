/**
 * Крафт, улучшение у мастера, разбор и продажа: цены, пределы и контрольные числа.
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { snapshot } from '../helpers/snapshot.js';
import { withRandom } from '../helpers/temporary.js';
import { CRYSTAL_COST } from '../../src/planner/data/craft-costs.js';
import { QUALITY } from '../../src/planner/data/quality.js';
import { RESOURCES } from '../../src/planner/data/resources.js';
import { baseCost, craftCost, openedQualities, pickQuality } from '../../src/planner/rules/craft.js';
import { makeItem } from '../../src/planner/rules/make-item.js';
import { itemPower } from '../../src/planner/rules/power.js';
import { salvageReturn, sellPrice } from '../../src/planner/rules/trade.js';
import { itemAt, missingResources, raiseTo, upgradeCost, upgradeTarget } from '../../src/planner/rules/upgrade.js';
import { freshState, replaceState, state } from '../../src/planner/state.js';

const make = (...args) => withRandom(3, () => makeItem(...args));

beforeEach(() => replaceState(freshState()));

test('редкости открываются уровнем профессии и рангом ветки', () => {
  assert.deepEqual(openedQualities(1), [1, 2]);
  assert.deepEqual(openedQualities(10), [3]);
  assert.deepEqual(openedQualities(50, 7), [3, 4, 5, 6, 7, 8, 9, 10]);
  for (let lv = 1; lv <= 50; lv++)
    for (let b = 0; b <= 7; b++) {
      const open = openedQualities(lv, b);
      assert.ok(open.length, `уровень ${lv}, ранг ${b}: ничего не открыто`);
      if (b < 7) assert.ok(open.every(q => openedQualities(lv, b + 1).includes(q)), 'ранг ничего не закрывает');
      assert.ok(open.includes(pickQuality(lv, b)));
    }
});

test('цена крафта: растет с качеством и уровнем, множитель ветки меняет только ресурсы', () => {
  for (const k of [0, 1, 2, 3]) {
    const raw = baseCost(k, 40);
    assert.ok(Math.abs(raw.ore + raw.hide + raw.ess - 50) <= 1, `семейство ${k}: сумма ${JSON.stringify(raw)}`);
    for (let q = 1; q < 10; q++)
      for (const id of ['ore', 'hide', 'ess', 'gold', 'heart', 'bossh']) {
        assert.ok(craftCost(k, 40, q + 1)[id] >= craftCost(k, 40, q)[id], `${id}, качество ${q + 1}`);
        assert.ok(craftCost(k, 50, q)[id] >= craftCost(k, 40, q)[id], `${id}, уровень`);
      }
  }
  const full = craftCost(0, 40, 10),
    thrift = craftCost(0, 40, 10, 0.95);
  assert.deepEqual([full.gold, full.ore], [1750, 1400]);
  assert.equal(thrift.ore, Math.round(1400 * 0.95));
  for (const id of ['gold', 'heart', 'bossh']) assert.equal(thrift[id], full[id], id);
});

test('улучшение: качество только вверх, вещь сильнее, цена складывается из шагов', () => {
  const it = make('dun', 40, 2, 0);
  let sum = {};
  for (let q = 3; q <= 10; q++) {
    const next = raiseTo(it, q),
      before = raiseTo(it, q - 1);
    assert.equal(next.q, q);
    assert.ok(itemPower(next) > itemPower(before), `качество ${q}`);
    assert.deepEqual([next.id, next.l, next.r, next.src], [it.id, it.l, it.r, it.src]);
    const step = upgradeCost(before, q);
    for (const k in step) sum[k] = (sum[k] || 0) + step[k];
    assert.deepEqual(upgradeCost(it, q), sum);
    assert.ok(step.cry === CRYSTAL_COST[q]);
  }
  assert.equal(Object.values(upgradeCost(it, it.q)).reduce((a, b) => a + b), 0, 'без шага нет цены');
  assert.equal(itemAt(it, 0).p.length, 0);
  assert.equal(raiseTo(it, 1), it, 'понизить нельзя');
  assert.equal(it.q, 2, 'исходная вещь не изменилась');
});

test('цель улучшения и нехватка ресурсов', () => {
  const it = make('dun', 40, 10, 0);
  assert.equal(upgradeTarget(it), 10);
  state.ft = -3;
  assert.equal(upgradeTarget(it), 0);
  state.res = Object.fromEntries(RESOURCES.map(([k]) => [k, 10]));
  assert.deepEqual(missingResources({ ore: 10, hide: 11, gold: 99 }).map(x => x[0]), ['hide', 'gold']);
});

test('разбор дешевле крафта, лучшее качество продается дороже', () => {
  for (let q = 0; q <= 10; q++)
    for (const t of [0, 5, 10]) {
      const it = make('dun', 45, q, t),
        back = salvageReturn(it),
        cost = craftCost([0, 1, 2][[0, 5, 10].indexOf(t)], 45, q, 0.95);
      for (const k of ['ore', 'hide', 'ess']) assert.ok(back[k] <= cost[k], `качество ${q}: ${k} ${back[k]} из ${cost[k]}`);
      assert.ok(back.cry <= CRYSTAL_COST[q]);
      if (q) assert.ok(sellPrice(it) > sellPrice({ ...it, q: q - 1 }));
    }
});

test('контрольные цены крафта, улучшения, разбора и продажи', () => {
  const out = {};
  for (const q of [1, 4, 7, 10]) {
    const it = make('dun', 50, q, 0);
    out[QUALITY[q].n] = { Крафт: craftCost(0, 50, q), Разбор: salvageReturn(it), Продажа: sellPrice(it) };
  }
  out['Улучшение меча 50 уровня от Broken до Celestial'] = upgradeCost(make('dun', 50, 0, 0), 10);
  snapshot('planner-prices', out);
});
