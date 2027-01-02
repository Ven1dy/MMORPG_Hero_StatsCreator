/**
 * Герой из прежних версий: рюкзака, крыльев, скакуна, духа и питомца больше нет, остальное в сохранении остается.
 */
import { resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanBuild } from '../../src/character/features/builds/clean.js';
import { calcBuild, currentBuild } from '../../src/character/rules/compare.js';
import { dropOldSlots, freshHero } from '../../src/character/state.js';

/* Каким героя записывал сайт до этой правки */
function savedHero() {
  const h = freshHero();
  Object.assign(h, { lv: 42, sel: 'wings', qs: { head: 5, pet: 3, back: 9 } });
  Object.assign(h.by.w, {
    co: { wings: 4, pet: 0, mount: 0, spirit: 0 },
    p: { belt: ['cr', null], spirit: ['cdr', 'res'] },
    sx: { belt: 'flask', back: 'camp' },
  });
  return h;
}

test('записи о прежних слотах убираются, остальной выбор цел', () => {
  const h = dropOldSlots(savedHero());
  assert.deepEqual([h.sel, h.lv, h.qs], ['weapon', 42, { head: 5 }]);
  assert.deepEqual(h.by.w, { ...freshHero().by.w, p: { belt: ['cr', null] }, sx: { belt: 'flask' } });
  assert.deepEqual(dropOldSlots(structuredClone(h)), h, 'второй раз менять нечего');
});

test('герой без своих качеств и нынешний герой не меняются', () => {
  const { qs, ...old } = freshHero();
  assert.deepEqual(dropOldSlots(old), freshHero());
  assert.equal(dropOldSlots({ ...freshHero(), sel: 'cloak' }).sel, 'cloak');
});

test('прежний герой и его сохраненная сборка считаются', () => {
  const old = savedHero();
  resetHero(dropOldSlots(structuredClone(old)));
  const build = cleanBuild({ cls: 'w', race: 0, lv: 42, q: 7, qs: old.qs, by: old.by.w });
  assert.deepEqual(build, cleanBuild(currentBuild()));
  assert.ok(calcBuild(build).atk > 0);
});
