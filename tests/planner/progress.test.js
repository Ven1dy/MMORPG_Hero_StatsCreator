/**
 * Профессии и ветки ремесла: очки, опыт, ранги и лимит. Надевание вещей: места и сумка.
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { withRandom } from '../helpers/temporary.js';
import { BRANCH_MAX_RANK } from '../../src/planner/data/branches.js';
import { ITEMS } from '../../src/planner/data/items.js';
import { TOTAL_POINTS } from '../../src/planner/data/professions.js';
import { BRANCH_POINT_LIMIT, branchRanksUsed, craftXp, gainBranchXp, rankCost, trimBranches } from '../../src/planner/rules/branches.js';
import { findItem, placeItem, takeOff, wearItem, wornItems, wornSlot } from '../../src/planner/rules/equip.js';
import { makeItem } from '../../src/planner/rules/make-item.js';
import { itemPower } from '../../src/planner/rules/power.js';
import { pointsSpent, pointsUsed, raiseCap } from '../../src/planner/rules/professions.js';
import { STORAGE_KEY, answer, freshState, replaceState, state } from '../../src/planner/state.js';

const kind = test => ITEMS.findIndex(test);
const make = (t, q = 3, l = 30) => withRandom(2, () => makeItem('dun', l, q, t));
const RING = kind(x => x.s === 'ring');
const STAFF = kind(x => x.h2);
const SHIELD = kind(x => x.s === 'off');

beforeEach(() => replaceState({ ...freshState(), bag: [], worn: {} }));

test('очки профессий: до 50 уровня стоит 38, больше 50 не потратить', () => {
  assert.equal(STORAGE_KEY, 'mmo-gear-v1');
  assert.deepEqual([10, 20, 30, 40, 50].map(cap => pointsSpent({ cap })), [0, 5, 12, 23, 38]);
  for (const p of state.prof) p.cap = 10;
  raiseCap(0, 50);
  assert.equal(state.prof[0].cap, 50);
  raiseCap(1, 50);
  assert.equal(state.prof[1].cap, 30, 'на оставшиеся 12 очков кап поднимается до 30');
  state.prof[1].cap = 20;
  raiseCap(2, 50);
  assert.equal(state.prof[2].cap, 20, 'из 7 очков 5 потрачено, на следующий кап не хватает');
  assert.ok(pointsUsed() <= TOTAL_POINTS);
});

test('ранги веток: полная ветка стоит 2800 опыта, выше седьмого ранга нет', () => {
  const clean = () => {
    state.br[0] = [0, 0, 0];
    state.bx[0] = [0, 0, 0];
  };
  assert.equal(Array.from({ length: BRANCH_MAX_RANK }, (_, n) => rankCost(n)).reduce((a, b) => a + b), 2800);
  clean();
  gainBranchXp(0, 0, 2799);
  assert.deepEqual([state.br[0][0], state.bx[0][0]], [6, 699]);
  gainBranchXp(0, 0, 5000);
  assert.deepEqual([state.br[0][0], state.bx[0][0]], [BRANCH_MAX_RANK, 0]);
  for (let q = 0; q < 10; q++) assert.ok(craftXp(40, q + 1) > craftXp(40, q));
});

test('лимит рангов: рост останавливается или снимает ранг со слабой ветки', () => {
  state.br[0] = [7, 3, 0];
  state.bx[0] = [0, 0, 0];
  state.ans.lim = 1;
  gainBranchXp(0, 1, 10000);
  assert.deepEqual(state.br[0], [7, 3, 0]);
  state.ans.lim = 2;
  gainBranchXp(0, 1, rankCost(3));
  assert.deepEqual(state.br[0], [6, 4, 0]);
  state.br[0] = [7, 7, 7];
  trimBranches();
  assert.equal(branchRanksUsed(0), BRANCH_POINT_LIMIT);
  state.ans.lim = 99;
  assert.equal(answer('lim'), 0, 'неизвестный ответ заменяется ответом по умолчанию');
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
