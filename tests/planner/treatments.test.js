/**
 * Заточка, подкладка, камни и именные приемы: заменяют свойство и не меняют силу вещи.
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { withRandom } from '../helpers/temporary.js';
import { TECHNIQUES } from '../../src/planner/data/branches.js';
import { ITEMS } from '../../src/planner/data/items.js';
import { BASE_PROPS, PROPS } from '../../src/planner/data/props.js';
import { STONES, TREATMENTS } from '../../src/planner/data/treatments.js';
import { LOOT } from '../../src/planner/features/simulator/loot.js';
import { makeItem } from '../../src/planner/rules/make-item.js';
import { itemPower } from '../../src/planner/rules/power.js';
import { setCraftLevel } from '../../src/planner/rules/professions.js';
import { craftedProps, itemProps } from '../../src/planner/rules/props.js';
import { salvageReturn } from '../../src/planner/rules/trade.js';
import { chosenTreatment, cutStone, insertStone, isStoneOpen, sharpen, stoneStock, treatmentOptions } from '../../src/planner/rules/treatments.js';
import { raiseTo } from '../../src/planner/rules/upgrade.js';
import { freshState, replaceState, state } from '../../src/planner/state.js';

const make = (q, t = 0) => withRandom(3, () => makeItem('dun', 40, q, t));

beforeEach(() => {
  replaceState({ ...freshState(), bag: [], worn: {}, pk: {}, gems: {}, trt: [null, null] });
  for (const id in state.res) state.res[id] = 100000;
});

test('у каждой обработки, камня и приема есть свойство, обычные вещи новых свойств не получают', () => {
  TREATMENTS.forEach((T, k) => [...T.list, ...T.learned].forEach(o => assert.ok(PROPS[k][o.p])));
  for (const s of Object.values(STONES)) assert.ok(PROPS[s.k][s.p]);
  TECHNIQUES.forEach((list, k) => list.forEach(t => assert.ok(PROPS[k][t.p], t.n)));
  ITEMS.forEach((T, t) => itemProps(T.k, 10, t).forEach(([i]) => assert.ok(i < BASE_PROPS)));
});

test('механики занимают свои места: строк столько же, сила та же', () => {
  for (let q = 0; q <= 10; q++) {
    const it = make(q),
      done = { ...it, tr: 7, tc: 1, gem: { id: 'ruby', q: 6 } };
    done.p = craftedProps(done);
    assert.equal(done.p.length, it.p.length, `качество ${q}`);
    assert.equal(itemPower(done), itemPower(it));
  }
  const top = { ...make(10), tr: 7, tc: 1, gem: { id: 'ruby', q: 6 } };
  assert.deepEqual(craftedProps(top).map(x => x[2]), ['treatment', 'technique', undefined, 'stone']);
  assert.deepEqual(craftedProps(top)[3], [1, 5, 'stone'], 'камень не сильнее своей редкости');
  assert.deepEqual(raiseTo({ ...make(5), tr: 7 }, 8).p[0], [7, 7, 'treatment'], 'улучшение сохраняет заточку');
});

test('развилка третьего ранга открывает обработку и камни', () => {
  state.br = [[3, 0, 0], [0, 0, 3], [3, 0, 0]];
  assert.equal(treatmentOptions(0, 0).length, 3);
  assert.equal(isStoneOpen('ruby'), false);
  state.pk = { '0-0-3': 0, '2-0-3': 0 };
  state.trt = [0, null];
  assert.deepEqual([treatmentOptions(0, 0).length, chosenTreatment(0, 0)], [4, 0]);
  assert.equal(chosenTreatment(0, 1), undefined, 'в другой ветке прием не изучен');
  assert.deepEqual([isStoneOpen('ruby'), isStoneOpen('opal'), isStoneOpen('amber')], [true, false, true]);
});

test('заточка готового оружия: берет цену, броню и вещь без свойств не точит', () => {
  const sword = make(5),
    gold = state.res.gold;
  assert.ok(sharpen(sword, 2));
  assert.equal(state.res.gold, gold - 50);
  assert.equal(sword.p[0][0], 2);
  assert.equal(sharpen(sword, 2), false, 'та же заточка');
  assert.equal(sharpen(sword, 0), false, 'прием не открыт');
  assert.equal(sharpen(make(0), 2), false);
  assert.equal(sharpen(make(5, 5), 2), false);
});

test('камень: огранка кладет в запас, вставка расходует, слабая вещь его не принимает', () => {
  setCraftLevel(2, 20);
  state.br[2] = [0, 0, 0];
  assert.ok(cutStone('amber') && cutStone('amber'));
  assert.equal(cutStone('ruby'), false);
  const [{ key, n }] = stoneStock();
  assert.deepEqual([key, n], ['amber-5', 2]);
  assert.equal(insertStone(make(4), key), false);
  assert.equal(insertStone(make(6, 5), key), false, 'камень оружия в броню не входит');
  const it = make(6);
  assert.ok(insertStone(it, key));
  assert.deepEqual([it.p[3][0], stoneStock()[0].n], [STONES.amber.p, 1]);
});

test('крафт ставит выбранную обработку и прием полной ветки, "Вторая жизнь" возвращает 40%', () => {
  setCraftLevel(0, 50);
  state.br[0] = [7, 0, 0];
  Object.assign(state, { ci: 0, cl: 50, cq: 6, trt: [7, null] });
  const it = withRandom(4, () => LOOT.craft());
  assert.deepEqual(it.p.slice(0, 2).map(x => [x[0], x[2]]), [[7, 'treatment'], [TECHNIQUES[0][0].p, 'technique']]);
  const before = salvageReturn(it).ore;
  state.pk = { '0-0-1': 1 };
  assert.ok(Math.abs(salvageReturn(it).ore / before - 4 / 3) < 0.01);
});
