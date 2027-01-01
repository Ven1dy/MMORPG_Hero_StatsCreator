/**
 * Панорама раздела «Путь 1-50»: края идут по порядку, рисунок строится на любой ширине, вехи горят до уровня героя.
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QUEST_LEVELS, SOURCES } from '../../src/planner/data/sources.js';
import { farRidges, ground } from '../../src/planner/features/road/map/ridges.js';
import { beacons } from '../../src/planner/features/road/map/route.js';
import { landmarks, roadside } from '../../src/planner/features/road/map/scenery.js';
import { ZONES, zoneValue } from '../../src/planner/features/road/map/zones.js';
import { powerRows, sourcePowers } from '../../src/planner/rules/source-power.js';

test('края мира идут по порядку, высота гор между ними меняется плавно', () => {
  ZONES.slice(1).forEach((z, i) => assert.ok(z.l > ZONES[i].l));
  for (const z of ZONES) assert.equal(zoneValue(z.l, 'high'), z.high);
  assert.equal(zoneValue(-5, 'high'), ZONES[0].high);
  assert.equal(zoneValue(60, 'high'), ZONES.at(-1).high);
  for (let l = 0; l < 52; l += 0.1) assert.ok(Math.abs(zoneValue(l + 0.1, 'high') - zoneValue(l, 'high')) < 0.02);
});

test('рисунок без испорченных чисел на телефоне и на широком экране', () => {
  for (const W of [320, 2560]) {
    const X = l => 20 + ((l - 1) / 49) * (W - 40),
      L = x => 1 + ((x - 20) / (W - 40)) * 49,
      Y = () => 230;
    const art = farRidges(W, 280, 1, L) + landmarks(1, W < 620, 280, X, Y) + ground(W, 280, 1, Y, L) + roadside(1, W < 620, X, Y);
    assert.doesNotMatch(art, /NaN|undefined|Infinity/);
  }
});

test('горят только пройденные вехи, под героем номер не повторяется', () => {
  const lit = c => beacons(l => l, () => 0, 1, c).split('#ffc954').length - 1;
  for (const c of [1, 9, 10, 28, 50]) assert.equal(lit(c), QUEST_LEVELS.filter(l => l <= c).length);
  assert.doesNotMatch(beacons(l => l, () => 0, 1, 30), />30<\/text>/);
});

test('у каждого источника своя строка силы, худшая вещь не выше лучшей', () => {
  for (let l = 1; l <= 50; l++) {
    const rows = powerRows(l);
    assert.deepEqual(rows.map(r => r[0]), SOURCES.map(s => s.id));
    for (const [id, l1, q1, l2, q2] of rows) assert.ok(l1 <= l2 && q1 <= q2, `${id}, уровень ${l}`);
  }
});

test('до 50 уровня сложнейшие данжи и боссы закрыты, дальше у каждого источника есть сила', () => {
  assert.deepEqual(Object.entries(sourcePowers(49)).filter(x => !x[1]).map(x => x[0]), ['hard', 'boss']);
  for (const x of Object.values(sourcePowers(50))) assert.ok(x.low > 0 && x.low <= x.high);
});
