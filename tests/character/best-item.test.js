/**
 * Подбор вещей: совет не хуже надетого, числа совпадают с calcBuild, правила вещей соблюдены. Полный набор: best-set-*.test.js.
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CASES, buildFor, caseName, checkRules, gainOf, near } from '../helpers/best.js';
import { bestSetOf, singlesOf } from '../../src/character/rules/best/index.js';
import { makeModel } from '../../src/character/rules/best/model.js';
import { runNow } from '../../src/character/rules/best/search.js';
import { hero } from '../../src/character/state.js';

for (const one of CASES) {
  const [cls, lv, q, qs, target, goal] = one;

  test(`замены по одной: ${caseName(one)}`, () => {
    const build = buildFor(cls, lv, q, qs),
      was = JSON.stringify(hero),
      { rows, total } = runNow(singlesOf(build, target, goal, 6));
    assert.ok(rows.length && total >= rows.length);
    rows.forEach((x, i) => {
      checkRules(build, x.build);
      near(gainOf(build, x.build, target, goal), x.gain[goal], `${x.slot} ${x.type}`);
      assert.ok(x.gain[goal] > 0 && (!i || x.gain[goal] <= rows[i - 1].gain[goal] + 1e-9));
    });
    assert.equal(JSON.stringify(hero), was, 'подбор не меняет героя');
  });
}

test('особые свойства игрока подбор не меняет', () => {
  const before = buildFor('w', 50, 7);
  before.by.sx = { off: 'riposte', belt: 'flask', ring1: 'fury', ring2: 'brink' };
  const { better, build } = runNow(bestSetOf(before, 'boss', 'dps')),
    { rows } = runNow(singlesOf(before, 'boss', 'dps', 5));
  assert.ok(better && rows.length);
  for (const x of [build, ...rows.map(r => r.build)]) assert.deepEqual(x.by.sx, before.by.sx);
});

test('одинаковый герой - одинаковый ответ', () => {
  const answer = () => runNow(bestSetOf(buildFor('w', 10, 3), 'mob', 'dps')).build;
  assert.deepEqual(answer(), answer());
});

test('быстрая оценка совпадает с calcBuild', () => {
  for (const cls of ['w', 'a', 'm'])
    for (const q of [0, 1, 2, 4, 7, 10]) {
      const build = buildFor(cls, 50, q, { cloak: 3 }),
        model = makeModel(build, 'player', 'all'),
        fast = model.power(model.sums(model.start), model.start);
      near(fast.dps / model.before.dps, 1, `${cls} ${q} урон`);
      near(fast.ehp / model.before.ehp, 1, `${cls} ${q} выживание`);
    }
});
