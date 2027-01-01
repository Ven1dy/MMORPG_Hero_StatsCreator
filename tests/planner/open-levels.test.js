/**
 * Что открыто на уровне героя и где взять качество: таблица и список под предметом на экране «Прогрессия».
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SOURCES } from '../../src/planner/data/sources.js';
import { isOpen, openSpan, waysTo } from '../../src/planner/rules/open-levels.js';
import { qualityRange } from '../../src/planner/rules/power.js';
import { powerRows, sourcePowers } from '../../src/planner/rules/source-power.js';

const LEVELS = Array.from({ length: 50 }, (_, i) => i + 1);
const QUALITIES = Array.from({ length: 11 }, (_, q) => q);

test('каждое качество источника когда-нибудь открыто, и уровни идут подряд', () => {
  for (const { id } of SOURCES) {
    const [low, high] = qualityRange(id);
    for (const q of QUALITIES) {
      const span = openSpan(id, q);
      assert.equal(!!span, q >= low && q <= high, `${id} ${q}`);
      if (span) for (const l of LEVELS) assert.equal(isOpen(id, q, l), l >= span[0] && l <= span[1], `${id} ${q}, уровень ${l}`);
    }
  }
});

test('открытые качества те же, по которым считается сила источника', () => {
  for (const l of LEVELS) {
    const powers = sourcePowers(l);
    for (const [id, , low, , high] of powerRows(l)) {
      const open = QUALITIES.filter(q => isOpen(id, q, l));
      if (powers[id]) assert.deepEqual([open[0], open.at(-1)], [low, high], `${id}, уровень ${l}`);
      else assert.deepEqual(open, []);
    }
  }
});

test('список: сначала открытое, потом ближайшее; шанс и сила без испорченных чисел', () => {
  for (const l of LEVELS)
    for (const q of QUALITIES) {
      const all = waysTo(q, l),
        closed = all.filter(x => !x.open);
      assert.ok(all.length > 0);
      assert.deepEqual(all.map(x => x.open), all.map(x => x.open).sort((a, b) => b - a));
      assert.deepEqual(closed.map(x => x.from), closed.map(x => x.from).sort((a, b) => a - b));
      for (const x of all) {
        assert.ok(x.id === 'craft' ? x.chance === null : x.chance > 0 && x.chance <= 100, `${x.id} ${q} на ${l}`);
        assert.ok(x.open ? x.power >= 1 : x.power === null);
      }
      /* нигде не взять сейчас - значит, кнопке «На N уровень» есть куда вести */
      if (!all[0].open) assert.ok(all.some(x => x.from > l), `${q} на ${l}`);
    }
});

test('Legendary на 28 уровне: нигде, раньше всех откроется крафт', () => {
  assert.deepEqual(waysTo(6, 28).map(x => [x.id, x.open, x.from]), [
    ['craft', false, 30],
    ['dun', false, 40],
    ['hard', false, 50],
    ['boss', false, 50],
  ]);
});
