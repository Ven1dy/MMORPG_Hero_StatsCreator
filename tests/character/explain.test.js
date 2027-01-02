/**
 * Подсказки характеристик: число равно расчету героя, видимые слагаемые складываются в видимый итог.
 */
import { resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CLASS_IDS } from '../../src/character/data/classes.js';
import { SECONDARY } from '../../src/character/data/secondary.js';
import { MAIN_STATS, POOL_STATS, STAT_GROUPS, explainStat } from '../../src/character/rules/explain/index.js';
import { recalc, totals } from '../../src/character/totals.js';

const IDS = [...new Set(['ATK', ...MAIN_STATS, ...POOL_STATS, ...STAT_GROUPS.flatMap(g => g.ids), ...Object.keys(SECONDARY)])];

/* '+1 180,5%' -> 1180.5 */
const numberIn = text => Number(text.replace(/\s/g, '').replace(',', '.').replace(/[%x]/g, ''));

const VALUES = { ATK: 'atk', HP: 'hp', MP: 'mp', PD: 'pd', MD: 'md' };

/* Герои с целыми, поврежденными и полностью сломанными вещами */
const HEROES = CLASS_IDS.flatMap(cls => [{ cls }, { cls, lv: 1, q: 1 }, { cls, lv: 33, q: 4, race: 1 }, { cls, q: 10, dead: 3 }, { cls, dead: 99 }]);

for (const h of HEROES)
  test(`подсказки сходятся: ${JSON.stringify(h)}`, () => {
    resetHero(h);
    recalc();
    const full = Object.keys(h).length === 1;
    for (const id of IDS) {
      const e = explainStat(id);
      assert.ok(Number.isFinite(e.value), `${id}: ${e.value}`);
      const expected = VALUES[id] ? totals[VALUES[id]] : (totals.v[id] ?? totals.t[id]);
      if (expected !== undefined && !(id in totals.t && !e.steps.length)) assert.ok(Math.abs(e.value - expected) < 1e-6, `${id}: ${e.value} вместо ${expected}`);
      const total = e.steps.find(x => x.total),
        parts = e.steps.filter(x => !x.total);
      if (total) {
        const sum = parts.reduce((a, x) => a + numberIn(x.text), 0);
        assert.ok(Math.abs(sum - numberIn(total.text)) < 1e-6, `${id}: слагаемые дают ${sum}, а итог ${total.text}`);
      }
      /* Шкала - это десятки полных расчетов, поэтому она строится только у героя по умолчанию */
      const { scale, where, gives, ...rest } = Object.getOwnPropertyDescriptors(e),
        all = JSON.stringify([Object.values(rest).map(x => x.value), where.get(), gives.get(), full ? scale.get() : 0]);
      assert.doesNotMatch(all, /NaN|undefined|Infinity|\[object/, id);
    }
  });

test('урона в секунду, запаса прочности и силы предметов среди характеристик нет', () => {
  for (const id of ['DPS', 'EHP', 'POW']) assert.ok(!IDS.includes(id), id);
});

test('в подсказках сказано, откуда очки характеристики и как идет восстановление', () => {
  resetHero({ cls: 'w' });
  recalc();
  const notes = id => explainStat(id).notes.join(' ');
  for (const id of ['str', 'vit', 'spi']) assert.match(notes(id), /50 на старте и по 5 за уровень/, id);
  for (const id of ['HPR', 'MPR']) {
    assert.match(notes(id), /за 15 мин/, id);
    assert.match(notes(id), /одно у всех классов/, id);
    assert.match(notes(id), /только бижутерия/, id);
  }
  assert.match(notes('HPR'), /В бою/);
  assert.doesNotMatch(notes('MPR'), /В бою/);
});
