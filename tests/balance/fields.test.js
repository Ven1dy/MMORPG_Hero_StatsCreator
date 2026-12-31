/**
 * Мастерская: исходные числа игры и id полей, пределы правок, применение и точный возврат, правки текстом.
 */
import { heroAt, resetHero } from '../helpers/hero.js';
import { withOverrides } from '../helpers/balance.js';
import { clearBrowser, readRecord, saveRecord } from '../helpers/browser.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { snapshot } from '../helpers/snapshot.js';
import { FIELDS, FIELD_BY_ID } from '../../src/balance/fields.js';
import { STORAGE_KEY, balance, cleanOverrides, overrideCount, setField, setOverrides, withOriginals } from '../../src/balance/overrides.js';
import { overridesToText, textToOverrides } from '../../src/balance/share.js';
import { migrateDuelKnobs } from '../../src/balance/start.js';

const numeric = FIELDS.filter(p => !p.o);
const values = () => Object.fromEntries(FIELDS.map(p => [p.id, p.get()]));

beforeEach(() => {
  clearBrowser();
  resetHero();
  setOverrides({}, 1);
});

test('исходные числа игры и постоянные id полей', () => {
  assert.equal(STORAGE_KEY, 'mmo-rules-v1');
  assert.equal(new Set(FIELDS.map(p => p.id)).size, FIELDS.length, 'id не повторяются');
  snapshot('balance-fields', values());
});

test('исходное значение каждого поля лежит в его пределах и в списке вариантов', () => {
  for (const p of FIELDS) {
    if (p.o) assert.ok(p.o.some(x => x[0] === p.def), `${p.id}: ${p.def} нет в списке`);
    else assert.ok(Number.isFinite(p.def) && p.def >= p.mn && p.def <= p.mx, `${p.id}: ${p.def} вне ${p.mn}..${p.mx}`);
    assert.ok(p.g && p.s && p.n && p.st !== 0, p.id);
  }
});

/* Соседнее допустимое значение, отличное от исходного */
const other = p => (p.o ? p.o.find(x => x[0] !== p.def)[0] : p.def + p.st <= p.mx ? p.def + p.st : p.def - p.st);

test('запись поля меняет ровно одно число', () => {
  const before = values();
  for (const p of FIELDS) {
    p.set(other(p));
    const now = values();
    p.set(p.def);
    assert.deepEqual(Object.keys(now).filter(id => now[id] !== before[id]), [p.id]);
    if (!p.o) assert.ok(Math.abs(now[p.id] - other(p)) < 1e-6, `${p.id}: ${now[p.id]} вместо ${other(p)}`);
  }
  assert.deepEqual(values(), before);
});

test('правки всех полей сразу применяются и снимаются без следа', () => {
  const before = values(),
    hp = heroAt('w').hp;
  withOverrides(Object.fromEntries(FIELDS.map(p => [p.id, other(p)])), () => {
    assert.equal(overrideCount(), FIELDS.length);
    assert.notEqual(heroAt('w').hp, hp);
  });
  assert.deepEqual(values(), before);
  assert.equal(heroAt('w').hp, hp);
});

test('недопустимые правки отбрасываются или прижимаются к пределу', () => {
  const p = numeric[0];
  assert.deepEqual(cleanOverrides({ [p.id]: 1e9 }), { [p.id]: p.mx });
  assert.deepEqual(cleanOverrides({ [p.id]: -1e9 }), { [p.id]: p.mn });
  assert.deepEqual(cleanOverrides({ [p.id]: p.def, нет: 5, wd: 'слово', 'pool.head.0': 'zzz' }), {});
  assert.deepEqual(cleanOverrides(null), {});
  assert.deepEqual(cleanOverrides({ same: 4.4 }), { same: 4 }, 'счетчики целые');
});

test('герой считается по правкам, withOriginals - по исходным числам', () => {
  const base = heroAt('w');
  withOverrides({ 'w.dmg': 200 }, () => {
    assert.ok(Math.abs(heroAt('w').atk - base.atk * 2) <= 1);
    assert.equal(withOriginals(() => heroAt('w').atk), base.atk);
    assert.ok(heroAt('w').atk > base.atk * 1.9, 'после withOriginals правки снова действуют');
    assert.equal(heroAt('a').atk, withOriginals(() => heroAt('a').atk));
  });
  assert.deepEqual(heroAt('w').src, base.src);
  assert.equal(heroAt('w').atk, base.atk);
});

test('правка сохраняется, null возвращает исходное', () => {
  setField('hpv', 12);
  assert.deepEqual(readRecord(STORAGE_KEY), { hpv: 12 });
  assert.equal(overrideCount(), 1);
  const R = heroAt('w', 1, 0);
  assert.equal(R.hp, Math.round((12 * R.t.vit + R.sum('hpf')) * (1 + R.sum('hp') / 100)));
  setField('hpv', null);
  assert.equal(overrideCount(), 0);
  assert.equal(FIELD_BY_ID.hpv.get(), FIELD_BY_ID.hpv.def);
});

test('правки текстом восстанавливаются без потерь', () => {
  const mine = { hpv: 12, 'w.dmg': 120, 'pool.head.0': 'cd' };
  setOverrides(mine, 1);
  const text = overridesToText();
  assert.match(text, /изменено 3/);
  assert.match(text, /было 10, стало 12/);
  assert.deepEqual(textToOverrides(text), balance.overrides);
  assert.equal(textToOverrides('без строки'), null);
  assert.equal(textToOverrides('#MMO{плохо}'), null);
});

test('старые ручки арены переносятся в правки один раз', () => {
  saveRecord('mmo-duel-v1', { f: [], k: { w: { dmg: 1.2, hp: 1 }, m: { def: 0.8 } } });
  const o = { 'w.hp': 90 };
  migrateDuelKnobs(o);
  assert.deepEqual(o, { 'w.hp': 90, 'w.dmg': 120, 'm.def': 80 });
  assert.deepEqual(readRecord('mmo-duel-v1'), { f: [] });
});
