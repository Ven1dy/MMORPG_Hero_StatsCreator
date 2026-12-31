/**
 * Подбор вещей: совет не хуже надетого, числа совпадают с calcBuild, правила вещей соблюдены.
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resetHero } from '../helpers/hero.js';
import { SECONDARY } from '../../src/character/data/secondary.js';
import { GAME } from '../../src/character/data/game.js';
import { bestSetOf, singlesOf } from '../../src/character/rules/best/index.js';
import { makeModel } from '../../src/character/rules/best/model.js';
import { runNow } from '../../src/character/rules/best/search.js';
import { calcBuild, currentBuild } from '../../src/character/rules/compare.js';
import { choicesFor, propsOf } from '../../src/character/rules/props.js';
import { foeFor } from '../../src/character/rules/worth-fight.js';
import { power } from '../../src/character/rules/worth.js';
import { hero, slotsFor } from '../../src/character/state.js';

const buildFor = (cls, lv, q, qs = {}) => {
  resetHero({ cls, lv, q, qs });
  return currentBuild();
};

const near = (a, b, text) => assert.ok(Math.abs(a - b) < 1e-6, `${text}: ${a} и ${b}`);

/* Прирост цели по полному расчету, без быстрой оценки */
function gainOf(before, after, target, goal) {
  const A = calcBuild(before),
    foe = foeFor(A, target),
    a = power(A, target, foe),
    b = power(calcBuild(after), target, foe),
    dps = b.dps / a.dps,
    ehp = b.ehp / a.ehp;
  return ({ dps, ehp, all: Math.sqrt(dps * ehp) }[goal] - 1) * 100;
}

/* Уровень, класс, раса и качество прежние; строки разрешены в слоте, без повторов и не чаще предела */
function checkRules(before, after) {
  for (const key of ['cls', 'race', 'lv', 'q', 'qs']) assert.deepEqual(after[key], before[key], key);
  const { cls, by } = after,
    count = {};
  for (const s of slotsFor(cls)) {
    const lines = propsOf(cls, s, by),
      own = by.p?.[s];
    if (own) assert.deepEqual(lines, own, `${s}: сайт заменил бы строки стандартными`);
    assert.equal(new Set(lines).size, lines.length, `${s}: повтор ${lines}`);
    for (const id of lines) {
      assert.ok(choicesFor(cls, s).includes(id), `${s}: нельзя ${id}`);
      count[id] = (count[id] || 0) + 1;
    }
  }
  for (const id in count) assert.ok(count[id] <= GAME.SAME, `${SECONDARY[id][0]} на ${count[id]} вещах`);
}

const CASES = [
  ['w', 50, 7, {}, 'boss', 'dps'],
  ['w', 50, 7, {}, 'player', 'all'],
  ['a', 10, 3, { wings: 0, chest: 6 }, 'player', 'ehp'],
  ['m', 50, 5, { weapon: 7, head: 6, hands: 9, feet: 6 }, 'mob', 'all'],
];

for (const [cls, lv, q, qs, target, goal] of CASES) {
  const name = `${cls}, ${lv} уровень, качество ${q}, ${target}, ${goal}`;

  test(`замены по одной: ${name}`, () => {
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

  test(`полный набор: ${name}`, () => {
    const build = buildFor(cls, lv, q, qs),
      set = runNow(bestSetOf(build, target, goal)),
      best = runNow(singlesOf(build, target, goal, 1)).rows[0];
    checkRules(build, set.build);
    near(gainOf(build, set.build, target, goal), set.gain[goal], 'прирост набора');
    assert.ok(set.gain[goal] >= best.gain[goal], 'набор не хуже одной замены');
    const again = runNow(bestSetOf(set.build, target, goal, build));
    assert.ok(again.gain[goal] < 0.05, `повторный подбор нашел еще ${again.gain[goal]}%`);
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
      const build = buildFor(cls, 50, q, { pet: 3 }),
        model = makeModel(build, 'player', 'all'),
        fast = model.power(model.sums(model.start), model.start);
      near(fast.dps / model.before.dps, 1, `${cls} ${q} урон`);
      near(fast.ehp / model.before.ehp, 1, `${cls} ${q} выживание`);
    }
});
