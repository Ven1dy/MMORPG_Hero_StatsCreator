/**
 * Профессии и ветки ремесла: очки, ранги, развилки и лимит. Надевание вещей: места и сумка.
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { withRandom } from '../helpers/temporary.js';
import { BRANCHES, BRANCH_POINT_LIMIT, TECHNIQUES } from '../../src/planner/data/branches.js';
import { ITEMS } from '../../src/planner/data/items.js';
import { CRAFTS, TOTAL_POINTS } from '../../src/planner/data/professions.js';
import { PRESETS } from '../../src/planner/features/professions/presets.js';
import { professionActions } from '../../src/planner/features/professions/actions.js';
import { branchBonus, branchRanksUsed, forkPick, openForks, pickFork, rankQualities, resetBranch, trimBranches } from '../../src/planner/rules/branches.js';
import { findItem, placeItem, takeOff, wearItem, wornItems, wornSlot } from '../../src/planner/rules/equip.js';
import { makeItem } from '../../src/planner/rules/make-item.js';
import { itemPower } from '../../src/planner/rules/power.js';
import { practiceItem, practiceRank } from '../../src/planner/rules/practice.js';
import { craftLimit, pointsSpent, pointsUsed, setCraftLevel, titleOf } from '../../src/planner/rules/professions.js';
import { STORAGE_KEY, freshState, replaceState, state } from '../../src/planner/state.js';

const kind = test => ITEMS.findIndex(test);
const make = (t, q = 3, l = 30) => withRandom(2, () => makeItem('dun', l, q, t));
const RING = kind(x => x.s === 'ring');
const STAFF = kind(x => x.h2);
const SHIELD = kind(x => x.s === 'off');

beforeEach(() => replaceState({ ...freshState(), bag: [], worn: {} }));

test('очки ремесел: до 50 уровня стоит 38, вещи новичка - до 10 уровня', () => {
  assert.equal(STORAGE_KEY, 'mmo-gear-v1');
  assert.deepEqual([10, 20, 30, 40, 50].map(cap => pointsSpent({ cap })), [0, 5, 12, 23, 38]);
  assert.deepEqual([1, 10, 20, 50].map(lv => craftLimit({ lv })), [10, 10, 20, 50]);
  for (const k of CRAFTS.keys()) setCraftLevel(k, 30);
  assert.equal(pointsUsed(), 36);
});

test('лимит 10 рангов: рост останавливается, лишнее снимается со слабой ветки', () => {
  state.br[0] = [7, 2, 0];
  state.bx[0] = [0, 0, 0];
  setCraftLevel(0, 50);
  practiceRank(0, 1);
  assert.deepEqual([state.br[0], state.bx[0]], [[7, 3, 0], [0, 0, 0]], 'полная ветка и вторая до третьего ранга');
  for (const i of [0, 1, 2]) assert.equal(practiceItem(0, i), false);
  assert.deepEqual(state.br[0], [7, 3, 0]);
  state.br[0] = [7, 6, 2];
  trimBranches();
  assert.deepEqual(state.br[0], [7, 3, 0]);
  state.br[0] = [7, 7, 7];
  trimBranches();
  assert.equal(branchRanksUsed(0), BRANCH_POINT_LIMIT);
});

test('развилки: выбор только на взятом ранге, действует один вариант', () => {
  state.br[0] = [6, 0, 0];
  state.pk = {};
  assert.deepEqual(openForks(0, 0), [1, 3, 6]);
  assert.deepEqual(branchBonus(0, 0), { res: 1, salvage: 0.3, spread: [90, 110] });
  assert.equal(pickFork(0, 1, 1, 0), false, 'ранг не взят');
  assert.equal(pickFork(0, 0, 1, 2), false, 'такого варианта нет');
  assert.equal(pickFork(0, 0, 2, 0), false, 'ранг 2 не развилка');
  assert.ok(pickFork(0, 0, 1, 0) && pickFork(0, 0, 6, 0));
  assert.deepEqual(branchBonus(0, 0), { res: 0.95, salvage: 0.3, spread: [95, 110] });
  assert.ok(pickFork(0, 0, 1, 1) && pickFork(0, 0, 6, 1));
  assert.deepEqual(branchBonus(0, 0), { res: 1, salvage: 0.4, spread: [90, 115] });
  assert.equal(branchBonus(0, 1).salvage, 0.3, 'бонус не переходит в другую ветку');
  state.br[0][0] = 5;
  assert.equal(forkPick(0, 0, 6), -1, 'потерянный ранг бонуса не дает');
  resetBranch(0, 0);
  assert.deepEqual([state.br[0][0], state.pk], [0, {}]);
});

test('ветка открывает все редкости от Legendary, у каждой ветки свой прием', () => {
  assert.deepEqual([2, 4, 5, 7].map(rankQualities), [[6], [7], [8], [9, 10]]);
  assert.deepEqual(TECHNIQUES.map(t => t.length), BRANCHES.map(b => b.length));
  assert.equal(new Set(TECHNIQUES.flat().map(t => t.n)).size, 9);
});

test('звания и готовые наборы: очков и рангов хватает, отложенные профессии очков не занимают', () => {
  assert.deepEqual([1, 19, 20, 30, 40, 50].map(lv => titleOf(lv).n), ['Ученик', 'Ученик', 'Подмастерье', 'Мастер', 'Великий мастер', 'Легенда']);
  PRESETS.forEach((p, i) => {
    professionActions.pre(i);
    assert.ok(pointsUsed() <= TOTAL_POINTS, p.n);
    for (const k of CRAFTS.keys()) assert.ok(branchRanksUsed(k) <= BRANCH_POINT_LIMIT, p.n);
  });
  const before = pointsUsed();
  state.prof[3].cap = 50;
  assert.equal(pointsUsed(), before);
});

test('кольца занимают свободное место, затем место слабейшего', () => {
  const [a, b, c] = [make(RING, 5), make(RING, 2), make(RING, 7)];
  for (const it of [a, b]) assert.ok(wearItem(it));
  assert.deepEqual([wornSlot(a), wornSlot(b)], ['ring1', 'ring2']);
  assert.ok(itemPower(b) < itemPower(a));
  assert.deepEqual(placeItem(c), { k: 'ring2', out: ['ring2'] });
  wearItem(c);
  assert.deepEqual(state.bag, [b]);
  assert.equal(findItem(b.id), b);
  assert.equal(wornItems().length, 2);
});

test('двуручное оружие и щит вытесняют друг друга', () => {
  const [staff, shield] = [make(STAFF), make(SHIELD)];
  wearItem(shield);
  wearItem(staff);
  assert.deepEqual([state.worn.off, state.worn.weapon, state.bag], [undefined, staff, [shield]]);
  wearItem(shield);
  assert.deepEqual([state.worn.off, state.worn.weapon, state.bag], [shield, undefined, [staff]]);
});

test('полная сумка: вещи не пропадают', () => {
  const [staff, shield, sword] = [make(STAFF), make(SHIELD), make(0)];
  wearItem(shield);
  wearItem(sword);
  state.bag = Array.from({ length: 30 }, () => make(5));
  assert.equal(wearItem(staff), false);
  takeOff('weapon');
  assert.deepEqual([state.worn.weapon, state.worn.off, state.bag.length], [sword, shield, 30]);
  state.bag[0] = make(0);
  assert.ok(wearItem(state.bag[0]), 'замена вещью из сумки возможна');
  assert.equal(state.bag.length, 30);
});
