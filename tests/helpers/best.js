/**
 * Подбор вещей для тестов: герои, прирост по полному расчету, правила вещей и проверка полного набора.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resetHero } from './hero.js';
import { SECONDARY } from '../../src/character/data/secondary.js';
import { GAME } from '../../src/character/data/game.js';
import { bestSetOf, singlesOf } from '../../src/character/rules/best/index.js';
import { runNow } from '../../src/character/rules/best/search.js';
import { calcBuild, currentBuild } from '../../src/character/rules/compare.js';
import { choicesFor, propsOf } from '../../src/character/rules/props.js';
import { foeFor } from '../../src/character/rules/worth-fight.js';
import { power } from '../../src/character/rules/worth.js';
import { slotsFor } from '../../src/character/state.js';

export const buildFor = (cls, lv, q, qs = {}) => {
  resetHero({ cls, lv, q, qs });
  return currentBuild();
};

export const near = (a, b, text) => assert.ok(Math.abs(a - b) < 1e-6, `${text}: ${a} и ${b}`);

/* Прирост цели по полному расчету, без быстрой оценки */
export function gainOf(before, after, target, goal) {
  const A = calcBuild(before),
    foe = foeFor(A, target),
    a = power(A, target, foe),
    b = power(calcBuild(after), target, foe),
    dps = b.dps / a.dps,
    ehp = b.ehp / a.ehp;
  return ({ dps, ehp, all: Math.sqrt(dps * ehp) }[goal] - 1) * 100;
}

/* Уровень, класс, раса и качество прежние; строки разрешены в слоте, без повторов и не чаще предела */
export function checkRules(before, after) {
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

/* Класс, уровень, качество, качество слотов, противник, цель */
export const CASES = [
  ['w', 50, 7, {}, 'boss', 'dps'],
  ['w', 50, 7, {}, 'player', 'all'],
  ['a', 10, 3, { wings: 0, chest: 6 }, 'player', 'ehp'],
  ['m', 50, 5, { weapon: 7, head: 6, hands: 9, feet: 6 }, 'mob', 'all'],
];

export const caseName = ([cls, lv, q, , target, goal]) => `${cls}, ${lv} уровень, качество ${q}, ${target}, ${goal}`;

/* Полный подбор идет 1-3 с, поэтому случаи разложены по файлам best-set-*: файлы выполняются одновременно */
export function testSet(hero) {
  const [cls, lv, q, qs, target, goal] = hero;
  test(`полный набор: ${caseName(hero)}`, () => {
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
