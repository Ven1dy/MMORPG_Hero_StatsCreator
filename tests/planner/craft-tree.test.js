/**
 * Дерево ремесла: взять ранги до узла, что мешает узлу, карточка навыка и итог ремесла.
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { BRANCH_MAX_RANK, TECHNIQUES } from '../../src/planner/data/branches.js';
import { CRAFTS, TITLES } from '../../src/planner/data/professions.js';
import { professionActions } from '../../src/planner/features/professions/actions.js';
import { nodeCard } from '../../src/planner/features/professions/node-card.js';
import { titleQualities } from '../../src/planner/features/professions/path.js';
import { summaryPanel } from '../../src/planner/features/professions/summary.js';
import { craftSummary } from '../../src/planner/rules/craft-summary.js';
import { practiceTo, rankBlock } from '../../src/planner/rules/practice.js';
import { setCraftLevel } from '../../src/planner/rules/professions.js';
import { freshState, replaceState, state } from '../../src/planner/state.js';

beforeEach(() => {
  replaceState({ ...freshState(), pk: {}, bk: {} });
  state.br = CRAFTS.map(() => [0, 0, 0]);
  state.bx = CRAFTS.map(() => [0, 0, 0]);
});

test('ранги берутся по порядку до нужного узла', () => {
  setCraftLevel(0, 50);
  assert.equal(practiceTo(0, 1, 4), true);
  assert.deepEqual([state.br[0], state.bx[0]], [[0, 4, 0], [0, 0, 0]]);
  assert.equal(practiceTo(0, 1, 2), true, 'взятый ранг ничего не меняет');
  assert.deepEqual(state.br[0], [0, 4, 0]);
});

test('закрытая редкость: назван ранг, на котором ветка остановится, и ранги не берутся', () => {
  setCraftLevel(1, 20);
  assert.equal(rankBlock(1, 2, 2), undefined);
  assert.deepEqual(rankBlock(1, 2, 3), { rank: 3, q: 6 });
  assert.deepEqual(rankBlock(1, 2, 7), { rank: 3, q: 6 });
  assert.equal(practiceTo(1, 2, 7), false);
  assert.deepEqual(state.br[1], [0, 0, 0]);
});

test('лимит 10 рангов закрывает узел, но не взятые ранги', () => {
  setCraftLevel(0, 50);
  state.br[0] = [7, 2, 0];
  assert.equal(rankBlock(0, 1, 3), undefined);
  assert.deepEqual(rankBlock(0, 1, 4), { limit: true });
  state.br[0] = [7, 3, 0];
  assert.equal(rankBlock(0, 0, 7), undefined);
  assert.deepEqual(rankBlock(0, 2, 1), { limit: true });
});

test('щелчок по половине развилки берет ранг и бонус, по закрытой - только выбирает ветку', () => {
  setCraftLevel(0, 40);
  state.ps = 0;
  professionActions.node('2-3-1');
  assert.deepEqual([state.br[0], state.bs[0], state.pk], [[0, 0, 3], 2, { '0-2-3': 1 }]);
  professionActions.node('1-7');
  assert.deepEqual([state.br[0], state.bs[0]], [[0, 0, 3], 1]);
});

test('итог ремесла складывает ранги, бонусы и прием', () => {
  setCraftLevel(0, 50);
  state.ps = 0;
  practiceTo(0, 0, BRANCH_MAX_RANK);
  professionActions.node('0-1-0');
  professionActions.node('0-6-1');
  const [melee, ranged] = craftSummary(0);
  assert.deepEqual([melee.q, melee.res, melee.spread, melee.technique, melee.style, melee.waits], [10, 0.95, [90, 115], TECHNIQUES[0][0], undefined, 1]);
  assert.deepEqual([ranged.q, ranged.res, ranged.salvage, ranged.technique, ranged.waits], [5, 1, 0.3, undefined, 0]);
  const html = summaryPanel();
  for (const text of ['-5%', '90-115%', 'Раскол', 'не выбрано: 1 бонус']) assert.ok(html.includes(text), text);
});

test('карточка есть у каждого узла, закрытый узел называет причину и не дает кнопок', () => {
  for (const k of CRAFTS.keys()) {
    state.ps = k;
    for (const lv of [1, 50]) {
      setCraftLevel(k, lv);
      for (const i of [0, 1, 2])
        for (let r = 1; r <= BRANCH_MAX_RANK; r++) {
          const html = nodeCard(i, r);
          assert.ok(!/undefined|NaN/.test(html), `${k}-${i}-${r}`);
          assert.equal(html.includes('pf-status no'), !!rankBlock(k, i, r));
          assert.equal(html.includes('btn main'), !rankBlock(k, i, r) && ![1, 3, 6].includes(r));
        }
    }
  }
});

test('каждая редкость от Uncommon стоит ровно на одном звании пути', () => {
  assert.deepEqual(TITLES.flatMap((_, i) => titleQualities(i)), [2, 3, 4, 5, 6, 7, 8, 9, 10]);
});
