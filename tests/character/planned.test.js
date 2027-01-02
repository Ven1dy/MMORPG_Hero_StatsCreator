/**
 * Характеристики, которые пока только числа: есть на вещах, подписаны, но силу героя и бой не меняют.
 */
import { heroAt, resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { CLASS_IDS } from '../../src/character/data/classes.js';
import { ICON_PATHS } from '../../src/character/data/icon-paths.js';
import { MORE_ICON_PATHS } from '../../src/character/data/icon-paths-more.js';
import { SECONDARY, isPlanned } from '../../src/character/data/secondary.js';
import { PLANNED } from '../../src/character/data/secondary-planned.js';
import { SLOT_POOLS } from '../../src/character/data/slot-pools.js';
import { SECONDARY_GROUPS, STAT_GROUPS } from '../../src/character/data/stat-groups.js';
import { worthRows, leftOut } from '../../src/character/features/stat-worth/rows.js';
import { explainStat } from '../../src/character/rules/explain/index.js';
import { choicesFor, setProp } from '../../src/character/rules/props.js';
import { TARGETS } from '../../src/character/rules/worth-fight.js';
import { gainOf } from '../../src/character/rules/worth.js';
import { hero, slotsFor } from '../../src/character/state.js';
import { recalc, totals } from '../../src/character/totals.js';
import { fightMany } from '../../src/duel/engine/fight.js';
import { versusStats } from '../../src/duel/rules/versus.js';
import { arenaFighter } from '../duel/battle.js';

const IDS = Object.keys(PLANNED);

beforeEach(() => resetHero());

test('у каждой характеристики есть имя без повторов, рисунок и место в группах', () => {
  const names = Object.values(SECONDARY).map(x => x[0]),
    icons = { ...ICON_PATHS, ...MORE_ICON_PATHS },
    grouped = SECONDARY_GROUPS.flatMap(g => g.ids),
    onPanel = STAT_GROUPS.flatMap(g => g.ids);
  assert.equal(new Set(onPanel).size, onPanel.length, 'строка панели повторяется');
  assert.equal(new Set(names).size, names.length, 'имена повторяются');
  for (const id in SECONDARY) {
    assert.ok(icons[SECONDARY[id][2].slice(1)], `${id}: нет рисунка ${SECONDARY[id][2]}`);
    assert.equal(grouped.filter(x => x === id).length, 1, id);
    assert.ok(onPanel.some(x => x.split('@')[0] === id), id);
  }
  assert.deepEqual(grouped.filter(id => !SECONDARY[id]), [], 'в дереве есть неизвестный код');
});

test('каждую можно поставить хотя бы одному классу, в стандартном наборе вещей их нет', () => {
  for (const id of IDS) {
    assert.ok(CLASS_IDS.some(c => slotsFor(c).some(s => choicesFor(c, s).includes(id))), id);
    for (const s in SLOT_POOLS) assert.ok(!SLOT_POOLS[s].includes(id), `${s}: ${id}`);
  }
});

test('число видно у героя и подписано', () => {
  for (const cls of CLASS_IDS)
    for (const id of IDS) {
      const s = slotsFor(cls).find(x => choicesFor(cls, x).includes(id));
      if (!s) continue;
      resetHero({ cls, lv: 50, q: 7 });
      setProp(cls, s, 0, id, hero.by[cls]);
      recalc();
      assert.ok(totals.v[id] > 0, `${cls} ${id}`);
      const notes = explainStat(id).notes.join(' ');
      assert.match(notes, /Пока только число/);
      assert.doesNotMatch(notes, /Предела нет/);
    }
});

test('ни оценка силы, ни бой их не замечают', () => {
  const much = Object.fromEntries(IDS.map(id => [id, 50])),
    rich = d => ({ ...d, v: { ...d.v, ...much } });
  for (const c of CLASS_IDS) {
    const R = heroAt(c);
    for (const target in TARGETS) for (const id of IDS) assert.equal(gainOf(R, id, 50, target).all, 0, `${c} ${target} ${id}`);
    const foe = arenaFighter('m');
    assert.deepEqual(fightMany(rich(arenaFighter(c)), foe, 5, {}, 1), fightMany(arenaFighter(c), foe, 5, {}, 1));
  }
});

test('в «Что выгоднее усилить» их нет ни в списке, ни среди пропущенных', () => {
  for (const target of ['player', 'mob', 'boss'])
    for (const id of [...worthRows(target, 'all').map(x => x.id), ...leftOut(target).map(x => x[0])]) assert.ok(!isPlanned(id), id);
});

test('сравнение бойцов показывает их, только если они есть хотя бы у одного', () => {
  const A = arenaFighter('w').R,
    ids = (x, y) => versusStats(x, y).flatMap(g => g.rows.map(r => r.id));
  assert.ok(!ids(A, A).some(isPlanned));
  assert.deepEqual(ids(A, { ...A, v: { ...A.v, ssk: 9 } }).filter(isPlanned), ['ssk']);
});
