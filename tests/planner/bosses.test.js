/**
 * Мировые боссы раздела "Источники": имена совпадают с вещами героя, каждая имморталка показана один раз, уникальное оружие показано все, снимки на месте.
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { test } from 'node:test';
import { BOSS_ITEMS, BOSS_TRIO } from '../../src/character/data/boss-items.js';
import { WEAPONS } from '../../src/character/data/weapons.js';
import { BOSSES } from '../../src/planner/data/bosses.js';
import { weaponCell, weaponTip } from '../../src/character/features/weapons/tip.js';
import { bossLoot, bossWeapons } from '../../src/planner/rules/bosses.js';

test('Боссы раздела - те же, что указаны у вещей', () => {
  const named = new Set(Object.values(BOSS_ITEMS).flatMap(slots => Object.values(slots).map(x => x[1])));
  assert.deepEqual(new Set(BOSSES.map(b => b.n)), named);
});

test('Каждая имморталка показана у одного босса и у своего класса', () => {
  const shown = BOSSES.flatMap(b => bossLoot(b.n).flatMap(({ cls, items }) => items.map(x => `${cls} ${x.slot} ${x.name}`)));
  const all = Object.entries(BOSS_ITEMS).flatMap(([cls, slots]) => Object.entries(slots).map(([slot, x]) => `${cls} ${slot} ${x[0]}`));
  assert.deepEqual(shown.sort(), all.sort());
});

test('Набор назван только там, где с босса падают все три его части', () => {
  for (const { n } of BOSSES)
    for (const { cls, items, set } of bossLoot(n)) {
      const parts = items.filter(x => x.trio).length;
      assert.equal(parts, set ? 3 : 0, `${n}, ${cls}`);
      assert.equal(set, parts ? BOSS_TRIO[cls][0] : null);
    }
});

test('Уникальное оружие показано все, у каждого есть ячейка и карточка со своим эффектом', () => {
  assert.deepEqual(bossWeapons().map(x => [x.cls, x.names]), Object.entries(WEAPONS).map(([cls, all]) => [cls, all.map(x => x[0])]));
  for (const { cls, names } of bossWeapons())
    names.forEach((name, i) => {
      const code = weaponCell(cls, i).match(/data-tip="arm:([^"]+)"/)[1],
        html = weaponTip.html(code);
      assert.ok(html.includes(name) && html.includes(WEAPONS[cls][i][3]), name);
      assert.doesNotMatch(html, /undefined|NaN/);
    });
});

test('Имя, которого нет в данных, дает пустой список', () => assert.deepEqual(bossLoot('Никто'), []));

test('Снимок каждого босса есть и не больше 60 КБ', () => {
  for (const { id } of BOSSES) {
    const { size } = statSync(new URL(`../../img/bosses/${id}.webp`, import.meta.url));
    assert.ok(size > 5000 && size <= 60000, `${id}: ${size} байт`);
  }
});
