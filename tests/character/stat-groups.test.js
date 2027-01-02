/**
 * Дерево характеристик: виды атаки, группы, подгруппы и пары «число и процент».
 */
import { resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CLASS_IDS } from '../../src/character/data/classes.js';
import { BASE_STATS, SECONDARY, isFlat } from '../../src/character/data/secondary.js';
import { KINDS, SECONDARY_GROUPS, STAT_GROUPS, classGroups, groupsFor, isKindStat } from '../../src/character/data/stat-groups.js';
import { explainStat } from '../../src/character/rules/explain/index.js';
import { labelOf } from '../../src/character/rules/explain/labels.js';
import { choicesFor } from '../../src/character/rules/props.js';
import { slotsFor } from '../../src/character/state.js';
import { recalc, totals } from '../../src/character/totals.js';
import { versusStats } from '../../src/duel/rules/versus.js';
import { arenaFighter } from '../duel/battle.js';

/* [прямое число, процент] */
const PAIRS = [['dmf', 'dmg'], ['cdf', 'cd'], ['pdf', 'pdp'], ['mdf', 'mdp'], ['cdrf', 'cdres'], ['dmrf', 'dmr'], ['hpf', 'hp'], ['mpf', 'mpp'], ['all', 'alp']];

test('группа собрана из подгрупп, имена групп и подгрупп внутри группы не повторяются', () => {
  for (const names of [STAT_GROUPS.map(g => g.name), ...STAT_GROUPS.map(g => g.parts.map(x => x.name))])
    assert.equal(new Set(names).size, names.length, names.join());
  for (const g of [...STAT_GROUPS, ...SECONDARY_GROUPS]) assert.deepEqual(g.ids, g.parts.flatMap(x => x.ids), g.name);
  assert.ok(SECONDARY_GROUPS.flatMap(g => g.ids).every(id => SECONDARY[id]), 'на вещах нет итогов расчета');
});

test('у пары одно число прямое, второе процент, стоят они в одной подгруппе', () => {
  for (const [flat, percent] of PAIRS) {
    assert.ok(isFlat(flat) && !isFlat(percent), `${flat} ${percent}`);
    const part = SECONDARY_GROUPS.flatMap(g => g.parts).find(x => x.ids.includes(flat));
    assert.ok(part.ids.includes(percent), `${flat} и ${percent} в разных подгруппах`);
  }
});

test('подписи внутри группы панели не повторяются', () => {
  resetHero();
  recalc();
  for (const g of STAT_GROUPS) {
    const names = g.ids.map(id => explainStat(id).name);
    assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), [], g.name);
  }
  const common = groupsFor(['w']).flatMap(g => g.ids).filter(id => id !== 'ATK').map(id => labelOf(id).name);
  assert.equal(new Set(common).size, common.length);
});

test('пустые группы и подгруппы не показываются', () => {
  assert.deepEqual(groupsFor(['a'], id => id === 'cd'), [{ name: 'Лучник: дальний бой', kind: 'a', ids: ['cd'], parts: [{ name: 'Крит', ids: ['cd'] }] }]);
});

test('сравнение бойцов идет по тем же подгруппам', () => {
  const A = arenaFighter('w').R;
  for (const g of versusStats(A, A)) assert.deepEqual(g.rows, g.parts.flatMap(x => x.rows), g.name);
});

test('у воина, лучника и мага свои урон, крит, скорость и точность, у хиллера свое лечение', () => {
  assert.deepEqual(STAT_GROUPS.slice(0, 4).map(g => g.kind), ['w', 'a', 'm', 'h']);
  for (const g of STAT_GROUPS.slice(0, 3)) {
    for (const id of ['ATK', 'dmf', 'dmg', 'cr', 'cd', 'cdf', 'WSP', 'acc', g.kind === 'm' ? 'cs' : 'as']) assert.ok(g.ids.includes(`${id}@${g.kind}`), `${g.name} ${id}`);
    assert.ok(!g.ids.includes(g.kind === 'm' ? 'as@m' : `cs@${g.kind}`), 'чужой скорости в колонке нет');
  }
  for (const id of ['hpo', 'hcr', 'hcd', 'hcs']) assert.ok(STAT_GROUPS[3].ids.includes(id), id);
});

test('вид атаки своего класса равен расчету, у чужого вида только база', () => {
  for (const cls of CLASS_IDS) {
    resetHero({ cls, lv: 50, q: 8 });
    recalc();
    for (const g of STAT_GROUPS.slice(0, 3))
      for (const code of g.ids) {
        const [id, kind] = code.split('@'),
          x = explainStat(code);
        assert.equal(x.foreign, kind !== cls, code);
        /* у самого урона вид уже назван в имени: «Урон ближнего боя» */
        assert.equal(x.kind, id === 'ATK' ? '' : KINDS[kind], code);
        if (kind === cls) assert.equal(x.value, explainStat(id).value, code);
        else if (id in SECONDARY) assert.equal(x.value, BASE_STATS[id] || 0, code);
        else assert.equal(x.value, 0, code);
        assert.doesNotMatch(JSON.stringify([x.gives, x.notes, x.where]), /NaN|undefined|null/, code);
      }
    assert.ok(explainStat(`cr@${cls}`).value === totals.v.cr && totals.v.cr > BASE_STATS.cr, cls);
  }
});

test('дерево класса содержит все, что можно надеть, и не содержит чужого вида', () => {
  for (const c of CLASS_IDS) {
    const ids = classGroups(c).flatMap(g => g.ids),
      can = new Set(slotsFor(c).flatMap(s => choicesFor(c, s)));
    assert.equal(new Set(ids).size, ids.length);
    for (const id of can) assert.ok(ids.includes(id), `${c} ${id}`);
    for (const id of ids.filter(isKindStat)) assert.ok(can.has(id), `${c} ${id}`);
  }
});

test('в сравнении разных классов вид атаки общий, чужих ему характеристик нет', () => {
  const rows = (a, b) => versusStats(arenaFighter(a).R, arenaFighter(b).R),
    ids = g => g.rows.map(x => x.id);
  assert.equal(rows('w', 'w')[1].name, 'Воин: ближний бой');
  assert.ok(!ids(rows('w', 'w')[1]).includes('cs'));
  assert.equal(rows('w', 'm')[1].name, 'Ближний бой, магия');
  assert.ok(['ATK', 'as', 'cs', 'pen', 'mpen'].every(id => ids(rows('w', 'm')[1]).includes(id)));
});
