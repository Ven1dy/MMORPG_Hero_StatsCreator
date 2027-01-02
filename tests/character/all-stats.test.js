/**
 * «Все основные» числом и процентом: расчет героя, оценка, подбор вещей, подсказки и таблица одежды.
 */
import { heroAt, resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { CLASSES, CLASS_IDS } from '../../src/character/data/classes.js';
import { STATS } from '../../src/character/data/stats.js';
import { tableColumns } from '../../src/character/features/gear-table/columns.js';
import { makeModel } from '../../src/character/rules/best/model.js';
import { calcBuild, currentBuild, diffHeroes } from '../../src/character/rules/compare.js';
import { explainStat } from '../../src/character/rules/explain/index.js';
import { setProp } from '../../src/character/rules/props.js';
import { foeFor } from '../../src/character/rules/worth-fight.js';
import { power, withMore } from '../../src/character/rules/worth.js';
import { hero } from '../../src/character/state.js';
import { recalc, totals } from '../../src/character/totals.js';

const near = (a, b, text, gap = 1e-6) => assert.ok(Math.abs(a - b) <= gap, `${text}: ${a} вместо ${b}`);
const number = s => Number(s.replace(/\s/g, '').replace(',', '.'));

/* Герой, у которого на плаще и груди стоят обе характеристики */
function wearBoth(cls) {
  resetHero({ cls, lv: 50, q: 10 });
  for (const s of ['cloak', 'chest']) ['all', 'alp'].forEach((id, i) => setProp(cls, s, i, id, hero.by[cls]));
  recalc();
}

beforeEach(() => resetHero());

test('сначала прибавляется число, потом процент, и только к характеристикам своего класса', () => {
  for (const c of CLASS_IDS) {
    wearBoth(c);
    const n = totals.sum('all'),
      p = totals.sum('alp');
    assert.ok(n > 0 && p > 0, c);
    for (const id in STATS) {
      const plain = (totals.lv[id] || 0) + totals.gear[id];
      near(totals.t[id], id in CLASSES[c].s ? (plain + n) * (1 + p / 100) : 0, `${c} ${id}`);
    }
  }
});

test('оценка прибавки совпадает с настоящим героем', () => {
  for (const c of CLASS_IDS) {
    resetHero({ cls: c, lv: 50, q: 10 });
    const put = ids => {
        ids.forEach((id, i) => setProp(c, 'cloak', i, id, hero.by[c]));
        return heroAt(c, 50, 10, 0, hero.by[c]);
      },
      plain = put(['mnt', 'luck']);
    for (const ids of [['all', 'luck'], ['mnt', 'alp']]) {
      const real = put(ids),
        id = ids.find(x => x === 'all' || x === 'alp'),
        guess = withMore(plain, id, real.sum(id));
      for (const key of ['atk', 'hp', 'pd', 'md']) near(guess[key], real[key], `${c} ${id} ${key}`, 1);
      assert.ok(real.atk > plain.atk && real.hp > plain.hp && real.mp > plain.mp, `${c} ${id}`);
    }
  }
});

test('подбор вещей считает их так же, как полный расчет', () => {
  for (const c of CLASS_IDS) {
    wearBoth(c);
    const build = currentBuild(),
      model = makeModel(build, 'player', 'all'),
      R = calcBuild(build),
      a = model.power(model.sums(model.start), model.start),
      b = power(R, 'player', foeFor(R, 'player'));
    for (const k of ['dps', 'ehp']) near(a[k], b[k], `${c} ${k}`);
    for (const id of ['all', 'alp']) assert.ok(model.live.has(id), id);
  }
});

test('подсказки складываются в итог и говорят, что дает каждая', () => {
  for (const c of CLASS_IDS) {
    wearBoth(c);
    const attack = { w: 'ATKW', a: 'ATKA', m: 'ATKM' }[c];
    for (const id of [...Object.keys(CLASSES[c].s), 'HP', 'MP', 'PD', 'MD', attack]) {
      const { steps } = explainStat(id);
      assert.ok(steps.some(s => /Все основные/.test(s.label)), `${c} ${id}: нет строки`);
      near(steps.filter(s => !s.total).reduce((a, s) => a + number(s.text), 0), number(steps.at(-1).text), `${c} ${id}`);
    }
    for (const id of ['all', 'alp']) {
      const x = explainStat(id);
      assert.equal(x.gives.length, 2, id);
      assert.doesNotMatch(x.notes.join(' ') + x.gives.join(' '), /Пока только число|NaN|undefined/, id);
    }
  }
});

test('таблица одежды: прибавка видна у вещи, столбец сходится с итогом', () => {
  for (const c of CLASS_IDS) {
    wearBoth(c);
    const main = CLASSES[c].main,
      col = tableColumns('main').find(x => x.id === main);
    near(col.slots.cloak, totals.src.all.find(x => x[2] === 'cloak')[1] + (totals.src[main].find(x => x[2] === 'cloak')?.[1] || 0), c);
    near(col.percent, totals.t[main] - totals.t[main] / (1 + totals.sum('alp') / 100), `${c}: проценты`, 0.01);
  }
});

test('в сравнении сборок виден рост силы, а не сама прибавка', () => {
  const before = calcBuild(currentBuild());
  wearBoth('w');
  const ids = diffHeroes(before, calcBuild(currentBuild())).map(x => x.id);
  assert.ok(ids.includes('str') && ids.includes('vit') && !ids.includes('all') && !ids.includes('alp'));
});
