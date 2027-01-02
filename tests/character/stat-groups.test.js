/**
 * Дерево характеристик: группы, подгруппы и пары «число и процент».
 */
import '../helpers/hero.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SECONDARY, isFlat } from '../../src/character/data/secondary.js';
import { SECONDARY_GROUPS, STAT_GROUPS, groupsWith } from '../../src/character/data/stat-groups.js';
import { labelOf } from '../../src/character/rules/explain/labels.js';
import { versusStats } from '../../src/duel/rules/versus.js';
import { arenaFighter } from '../duel/battle.js';

/* [прямое число, процент] */
const PAIRS = [['dmf', 'dmg'], ['cdf', 'cd'], ['pdf', 'pdp'], ['mdf', 'mdp'], ['cdrf', 'cdres'], ['dmrf', 'dmr'], ['hpf', 'hp'], ['mpf', 'mpp'], ['all', 'alp']];

test('группа собрана из подгрупп, имена подгрупп не повторяются', () => {
  const names = STAT_GROUPS.flatMap(g => g.parts.map(x => x.name));
  assert.equal(new Set(names).size, names.length);
  for (const g of [...STAT_GROUPS, ...SECONDARY_GROUPS]) assert.deepEqual(g.ids, g.parts.flatMap(x => x.ids), g.name);
  assert.ok(SECONDARY_GROUPS.flatMap(g => g.ids).every(id => SECONDARY[id]), 'на вещах нет итогов расчета');
});

test('у пары одно число прямое, второе процент, стоят они в одной подгруппе', () => {
  for (const [flat, percent] of PAIRS) {
    assert.ok(isFlat(flat) && !isFlat(percent), `${flat} ${percent}`);
    const part = STAT_GROUPS.flatMap(g => g.parts).find(x => x.ids.includes(flat));
    assert.ok(part.ids.includes(percent), `${flat} и ${percent} в разных подгруппах`);
  }
});

test('подписи на панели не повторяются', () => {
  const names = STAT_GROUPS.flatMap(g => g.ids).map(id => labelOf(id).name);
  assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), []);
});

test('пустые группы и подгруппы не показываются', () => {
  assert.deepEqual(groupsWith(id => id === 'cd'), [{ name: 'Атака', ids: ['cd'], parts: [{ name: 'Критический урон', ids: ['cd'] }] }]);
});

test('сравнение бойцов идет по тем же подгруппам', () => {
  const A = arenaFighter('w').R;
  for (const g of versusStats(A, A)) assert.deepEqual(g.rows, g.parts.flatMap(x => x.rows), g.name);
});
