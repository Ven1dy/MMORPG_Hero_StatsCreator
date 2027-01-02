/**
 * Сила вещи, источники, дроп и свойства планировщика, контрольные числа силы и шансов.
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { snapshot } from '../helpers/snapshot.js';
import { withRandom } from '../helpers/temporary.js';
import { ITEMS } from '../../src/planner/data/items.js';
import { MAX_PROPS, PROPS } from '../../src/planner/data/props.js';
import { QUALITY } from '../../src/planner/data/quality.js';
import { SOURCES } from '../../src/planner/data/sources.js';
import { dropOdds, rollIndex } from '../../src/planner/rules/drop.js';
import { kindsOf, makeItem, pickItemType } from '../../src/planner/rules/make-item.js';
import { basePower, dungeonMaxQuality, itemPower, qualityRange } from '../../src/planner/rules/power.js';
import { itemProps } from '../../src/planner/rules/props.js';
import { freshState, replaceState, state } from '../../src/planner/state.js';

const DROPS = SOURCES.map(s => s.id).filter(id => id !== 'craft');

beforeEach(() => replaceState(freshState()));

test('шансы качеств: сумма 100%, только качества источника, чем лучше, тем реже', () => {
  for (const id of DROPS)
    for (let l = 1; l <= 50; l++) {
      const odds = dropOdds(id, l),
        [low, high] = qualityRange(id),
        top = id === 'dun' ? dungeonMaxQuality(l) : high;
      assert.equal(odds.length, QUALITY.length);
      assert.ok(Math.abs(odds.reduce((a, b) => a + b) - 100) < 1e-9, `${id} ${l}`);
      odds.forEach((x, q) => assert.equal(x > 0, q >= low && q <= top, `${id}, уровень ${l}, качество ${q}: ${x}`));
      for (let q = low; q < top; q++) assert.ok(odds[q + 1] < odds[q], `${id}: качество ${q + 1} не реже ${q}`);
    }
});

test('случайный выбор следует шансам и не выходит за список', () => {
  const odds = dropOdds('boss', 50),
    n = 20000,
    count = odds.map(() => 0);
  withRandom(1, () => {
    for (let i = 0; i < n; i++) count[rollIndex(odds)]++;
  });
  odds.forEach((x, q) => assert.ok(Math.abs((count[q] / n) * 100 - x) < 1.5, `качество ${q}: ${count[q]} из ${n}`));
  /* сумма шансов из-за округления чуть меньше 100: выбирается последнее возможное */
  assert.equal(rollIndex([0, 0, 0]), -1);
  assert.equal(rollIndex([1e-9, 0, 0]), 0);
});

test('сила растет с уровнем и качеством, крафт сильнее данжа, данж сильнее квеста', () => {
  for (let l = 1; l <= 50; l++)
    for (let q = 0; q <= 10; q++) {
      for (const src of ['quest', 'dun', 'craft']) {
        assert.ok(basePower(l + 1, q, src) >= basePower(l, q, src));
        if (q < 10) assert.ok(basePower(l, q + 1, src) >= basePower(l, q, src));
      }
      assert.ok(basePower(l, q, 'craft') >= basePower(l, q, 'dun') && basePower(l, q, 'dun') >= basePower(l, q, 'quest'));
    }
  assert.equal(basePower(50, 10, 'dun'), 150);
  assert.equal(basePower(50, 0, 'dun'), 50);
});

test('разброс, свойства и двуручность входят в силу вещи', () => {
  const sword = { t: 0, l: 50, q: 0, src: 'dun' },
    staff = ITEMS.findIndex(x => x.h2);
  assert.equal(itemPower(sword), 50);
  assert.equal(itemPower({ ...sword, r: 1.1 }), 55);
  assert.equal(itemPower({ ...sword, p: [1, 2, 3, 4, 5] }), 55);
  assert.equal(itemPower({ ...sword, t: staff }), 75);
  assert.equal(itemPower({ ...sword, l: 0 }), 1, 'сила не бывает нулевой');
  assert.equal(itemPower({ ...sword, src: 'quest' }), 40, 'слабая основа остается и после улучшения');
});

test('свойства: число по качеству, без повторов, сила от 1 до 9', () => {
  ITEMS.forEach((T, t) => {
    for (let q = 0; q <= 10; q++) {
      const p = itemProps(T.k, q, t);
      assert.equal(p.length, MAX_PROPS[q]);
      assert.equal(new Set(p.map(x => x[0])).size, p.length, `${T.n}, качество ${q}`);
      for (const [i, v] of p) assert.ok(PROPS[T.k][i] && v >= 1 && v <= 9);
    }
  });
});

test('новая вещь: разброс от 0,9 до 1,1, вид из нужного слота, номера не повторяются', () => {
  withRandom(7, () => {
    const made = [];
    for (let i = 0; i < 2000; i++) made.push(makeItem('dun', 30, i % 11));
    for (const it of made) {
      assert.ok(it.r >= 0.9 && it.r <= 1.1);
      assert.ok(ITEMS[it.t] && kindsOf(ITEMS[it.t].s).includes(it.t));
      assert.doesNotMatch(it.n, /undefined/);
      assert.equal('w' in it, ITEMS[it.t].k === 1);
    }
    assert.equal(new Set(made.map(x => x.id)).size, made.length);
    for (let i = 0; i < 500; i++) assert.notEqual(ITEMS[pickItemType('mob')].k, 3, 'особые предметы с мобов не падают');
    for (const src of ['dun', 'hard', 'boss'])
      assert.ok(Array.from({ length: 200 }, () => pickItemType(src)).some(t => ITEMS[t].k === 3), `особые предметы падают: ${src}`);
  });
});

test('контрольные числа силы и шансов', () => {
  const power = {},
    odds = {};
  for (const src of ['quest', 'dun', 'craft'])
    for (const l of [1, 25, 50]) for (const q of [0, 5, 10]) power[`${src}, уровень ${l}, ${QUALITY[q].n}`] = basePower(l, q, src);
  for (const id of DROPS)
    dropOdds(id, 50).forEach((x, q) => {
      if (x) odds[`${id}, ${QUALITY[q].n}`] = x;
    });
  snapshot('planner-power', { 'Сила': power, 'Шанс на 50 уровне, %': odds });
});

test('порядок видов вещей: сохранения помнят номера', () => {
  snapshot('order-items', Object.fromEntries(ITEMS.map((x, i) => [i, `${x.n} (${x.s})`])));
});
