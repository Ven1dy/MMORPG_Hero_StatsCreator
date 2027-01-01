/**
 * «Разобрать все»: нужен второй щелчок, уходит вся сумка, надетое остается.
 */
import { addElement } from '../helpers/browser.js';
import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import { withRandom } from '../helpers/temporary.js';
import { simulatorActions } from '../../src/planner/features/simulator/actions.js';
import { ASK_TIME, DOUBLE_CLICK, isAsking } from '../../src/planner/features/simulator/salvage-all.js';
import { renderBulkButtons } from '../../src/planner/features/simulator/view.js';
import { kindsOf, makeItem } from '../../src/planner/rules/make-item.js';
import { salvageReturn } from '../../src/planner/rules/trade.js';
import { freshState, replaceState, state } from '../../src/planner/state.js';

const make = (f, q) => withRandom(2, () => ({ ...makeItem('dun', 30, 4, kindsOf(f)[0]), q }));
const click = () => simulatorActions.bulk('all');
const bulk = addElement('bulk');

mock.timers.enable({ apis: ['setTimeout', 'Date'] });
beforeEach(() => {
  mock.timers.tick(ASK_TIME);
  replaceState({ ...freshState(), bag: [make('ring', 1), make('head', 9)], worn: { weapon: make('weapon', 6) } });
});

test('первый щелчок спрашивает, второй разбирает все вещи сумки и дает за них ресурсы', () => {
  const { bag, worn } = state,
    weapon = worn.weapon,
    before = { ...state.res };
  state.sel = bag[1].id;
  click();
  renderBulkButtons();
  assert.equal(state.bag.length, 2);
  assert.match(bulk.innerHTML, /bulk-sure.*Точно разобрать 2\?/);
  mock.timers.tick(DOUBLE_CLICK);
  click();
  assert.deepEqual([state.bag, state.worn.weapon, state.sel], [[], weapon, null]);
  for (const k of ['ore', 'hide', 'ess', 'cry']) {
    assert.equal(state.res[k], before[k] + bag.reduce((a, it) => a + salvageReturn(it)[k], 0), k);
  }
});

test('случайный двойной щелчок ничего не разбирает', () => {
  click();
  mock.timers.tick(DOUBLE_CLICK - 1);
  click();
  assert.equal(state.bag.length, 2);
});

test('время вышло или сумка изменилась: вопрос задается заново', () => {
  click();
  mock.timers.tick(ASK_TIME);
  assert.ok(!isAsking());
  assert.doesNotMatch(bulk.innerHTML, /bulk-sure/);
  click();
  mock.timers.tick(DOUBLE_CLICK);
  state.bag.push(make('ring', 10));
  assert.ok(!isAsking());
  click();
  assert.equal(state.bag.length, 3);
});

test('надетая вещь остается выбранной, в пустой сумке кнопка не работает', () => {
  state.sel = state.worn.weapon.id;
  click();
  mock.timers.tick(DOUBLE_CLICK);
  click();
  assert.equal(state.sel, state.worn.weapon.id);
  click();
  assert.ok(!isAsking());
  renderBulkButtons();
  assert.match(bulk.innerHTML, /data-bulk="all"[^>]*disabled/);
});
