/**
 * Задания веток, книга мастера, шедевры и ремесла в старых сохранениях.
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { RANK_TASKS } from '../../src/planner/data/branches.js';
import { MASTERPIECES } from '../../src/planner/data/masterpieces.js';
import { CRAFTS, TOTAL_POINTS } from '../../src/planner/data/professions.js';
import { professionActions } from '../../src/planner/features/professions/actions.js';
import { bookKey, branchBook, branchTask, countItem, itemWorth, resetBranch } from '../../src/planner/rules/branches.js';
import { openedQualities } from '../../src/planner/rules/craft.js';
import { createMasterpiece, masterpieceBlocks, nextMasterpiece } from '../../src/planner/rules/masterpiece.js';
import { emptyCraftFields, fixCrafts } from '../../src/planner/rules/old-saves.js';
import { canPractice, practiceRank } from '../../src/planner/rules/practice.js';
import { pointsUsed, setCraftLevel } from '../../src/planner/rules/professions.js';
import { freshState, replaceState, state } from '../../src/planner/state.js';

const zero = () => CRAFTS.map(() => [0, 0, 0]);
const rich = () => Object.keys(state.res).forEach(id => (state.res[id] = 100000));

beforeEach(() => {
  replaceState({ ...freshState(), ...emptyCraftFields(), br: zero(), bx: zero() });
  for (const k of CRAFTS.keys()) setCraftLevel(k, 1);
});

test('задание: новая вещь засчитывается за три, повтор за одну, слабая и низкая не считаются', () => {
  setCraftLevel(0, 20);
  state.br[0][0] = 1;
  const it = { t: 0, l: 20, q: 3 };
  assert.deepEqual(branchTask(0, 0), { n: 5, q: 3 });
  assert.deepEqual([itemWorth(it), itemWorth({ ...it, q: 2 }), itemWorth({ ...it, l: 9 })], [3, 0, 0]);
  countItem(it);
  assert.deepEqual([state.bx[0][0], itemWorth(it), itemWorth({ ...it, q: 4 }), itemWorth({ ...it, t: 1 })], [3, 1, 3, 3]);
  countItem(it);
  countItem(it);
  assert.deepEqual([state.br[0][0], state.bx[0][0]], [2, 0], 'ранг взят, счет начат заново');
});

test('книга брони различает вес, сброс ветки стирает только ее записи', () => {
  setCraftLevel(1, 10);
  const t = 5;
  for (const w of [0, 1]) countItem({ t, w, l: 10, q: 3 });
  assert.notEqual(bookKey({ t, w: 0, q: 3 }), bookKey({ t, w: 1, q: 3 }));
  resetBranch(1, 0);
  assert.deepEqual([branchBook(1, 0).length, branchBook(1, 1).length], [0, 1]);
});

test('весь путь проходим: шедевры до 50 и полная ветка в каждом ремесле', () => {
  for (const k of CRAFTS.keys()) {
    replaceState({ ...freshState(), ...emptyCraftFields(), br: zero(), bx: zero() });
    for (const j of CRAFTS.keys()) setCraftLevel(j, 1);
    rich();
    for (const m of MASTERPIECES) {
      while (canPractice(k, 0)) practiceRank(k, 0);
      assert.deepEqual(masterpieceBlocks(k, 0), [], `${CRAFTS[k].n}, ступень ${m.to}`);
      assert.ok(openedQualities(m.from, state.br[k][0]).includes(m.q), 'редкость шедевра уже открыта');
      assert.ok(createMasterpiece(k, 0));
    }
    while (canPractice(k, 0)) practiceRank(k, 0);
    assert.deepEqual([state.prof[k].lv, state.br[k][0], nextMasterpiece(k)], [50, RANK_TASKS.length, undefined]);
  }
});

test('шедевр: списывает цену, без очков или ресурсов невозможен, после возврата очков не создается заново', () => {
  setCraftLevel(0, 10);
  for (const id in state.res) state.res[id] = 0;
  assert.equal(createMasterpiece(0, 0), false);
  rich();
  assert.ok(createMasterpiece(0, 0));
  assert.deepEqual([state.prof[0].lv, state.show[0][20].q], [20, 3]);
  assert.ok(state.res.gold < 100000);
  professionActions.back();
  assert.equal(state.prof[0].lv, 10);
  const gold = state.res.gold;
  assert.ok(createMasterpiece(0, 0));
  assert.equal(state.res.gold, gold, 'нужны только очки');
  setCraftLevel(1, 50);
  setCraftLevel(2, 20);
  assert.ok(TOTAL_POINTS - pointsUsed() < 7);
  assert.equal(createMasterpiece(0, 0), false, 'очков не хватает');
});

test('старое сохранение: уровень равен оплаченной ступени, опыт веток обнулен, витрина заполнена', () => {
  const old = freshState();
  delete old.bk;
  old.prof[0] = { lv: 34, cap: 40 };
  old.prof[1] = { lv: 18, cap: 20 };
  old.prof[2] = { lv: 6, cap: 10 };
  old.bx = [[260, 0, 90], [0, 0, 140], [0, 0, 0]];
  replaceState({ ...freshState(), ...emptyCraftFields(), ...old, bk: {}, show: [{}, {}, {}] });
  fixCrafts(old);
  assert.deepEqual(CRAFTS.map((_, k) => state.prof[k].lv), [40, 20, 1]);
  assert.deepEqual(state.bx, zero());
  assert.deepEqual(state.show.map(x => Object.keys(x)), [['10', '20', '30', '40'], ['10', '20'], []]);
});
