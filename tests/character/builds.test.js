/**
 * Сборки: восстановление из текста без потерь, чужие и испорченные данные, отличия двух героев, порядок строк в данных.
 */
import { resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { snapshot } from '../helpers/snapshot.js';
import { COMPANIONS } from '../../src/character/data/companions.js';
import { CLASS_IDS } from '../../src/character/data/classes.js';
import { SETS } from '../../src/character/data/sets.js';
import { WEAPONS } from '../../src/character/data/weapons.js';
import { cleanBuild } from '../../src/character/features/builds/clean.js';
import { buildToText, textToBuilds } from '../../src/character/features/builds/share.js';
import { calcBuild, currentBuild, diffHeroes } from '../../src/character/rules/compare.js';
import { setArmor, setProp } from '../../src/character/rules/props.js';
import { STORAGE_KEY, hero } from '../../src/character/state.js';

const numbers = R => ({ atk: R.atk, hp: R.hp, mp: R.mp, pd: R.pd, md: R.md, dps: R.dps, ehp: R.ehp, v: R.v, t: R.t });

beforeEach(() => resetHero());

test('сборка из текста дает того же героя', () => {
  for (const cls of CLASS_IDS) {
    resetHero({ cls, race: 1, lv: 50, q: 8, qs: { head: 10, weapon: 6 } });
    setProp(cls, 'chest', 0, 'ms', hero.by[cls]);
    setArmor(cls, 'legs', cls === 'm' ? 'plate' : 'cloth', hero.by[cls]);
    const saved = cleanBuild(currentBuild()),
      [back] = textToBuilds(buildToText({ id: 1, name: 'Проба', ...saved }));
    assert.equal(back.name, 'Проба');
    assert.deepEqual(back.build, saved);
    assert.deepEqual(numbers(calcBuild(back.build)), numbers(calcBuild(currentBuild())));
    assert.deepEqual(diffHeroes(calcBuild(back.build), calcBuild(currentBuild())), []);
  }
});

test('испорченная и чужая сборка не ломает расчет', () => {
  assert.deepEqual(textToBuilds('просто текст #MMOBUILD{обрыв'), []);
  for (const bad of [null, 5, [], {}, { cls: 'x', by: {} }, { cls: 'toString', by: {} }]) assert.equal(cleanBuild(bad), null);
  const b = cleanBuild({ cls: 'w', race: 99, lv: 1e9, q: -5, qs: { head: 77, лишний: 3 }, by: { k: { head: 'zz' }, wp: 99, co: { wings: 'a' }, p: { head: ['zz', 1] } } });
  assert.ok(b.lv <= 50 && b.lv >= 1 && b.q >= 0);
  assert.deepEqual(b.qs, {});
  assert.ok(Number.isFinite(calcBuild(b).atk));
});

test('отличия героев: знак и единицы', () => {
  const a = calcBuild(currentBuild());
  hero.q = 9;
  const b = calcBuild(currentBuild()),
    rows = diffHeroes(a, b),
    atk = rows.find(x => x.id === 'ATK');
  assert.deepEqual([atk.from, atk.to, atk.delta], [a.atk, b.atk, b.atk - a.atk]);
  assert.ok(rows.every(x => x.delta && Number.isFinite(x.delta)));
  assert.deepEqual(diffHeroes(b, a).map(x => -x.delta), rows.map(x => x.delta));
});

test('порядок оружия, сетов и спутников: сохранения помнят номера', () => {
  assert.equal(STORAGE_KEY, 'mmo-char-v1');
  const names = list => Object.fromEntries(list.map((x, i) => [i, x[0]]));
  snapshot('order-character', {
    Оружие: Object.fromEntries(CLASS_IDS.map(c => [c, names(WEAPONS[c])])),
    Сеты: Object.fromEntries(CLASS_IDS.map(c => [c, names(SETS[c])])),
    Спутники: Object.fromEntries(Object.entries(COMPANIONS).map(([s, list]) => [s, names(list)])),
  });
});
