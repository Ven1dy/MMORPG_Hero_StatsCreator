/**
 * Особые свойства бойца арены: выключены по умолчанию, берутся у героя своего класса, ниже Mythic их нет.
 */
import { resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { hero } from '../../src/character/state.js';
import { SPECIAL_QUALITY } from '../../src/character/data/specials.js';
import { itemSpecial } from '../../src/character/rules/specials.js';
import { specialButtons } from '../../src/duel/features/fighters/panel-specials.js';
import { fighterSummary } from '../../src/duel/features/tests/log.js';
import { buildFighter } from '../../src/duel/rules/fighter.js';
import { fighterSpecials, specialsKey } from '../../src/duel/rules/specials.js';
import { duel } from '../../src/duel/state.js';

const WARRIOR = { off: 'riposte', belt: 'flask', back: 'camp', ring1: 'fury' };
const ARCHER = { off: 'riposte', cloak: 'mist', ear2: 'echo' };

const make = (c, sx, q = SPECIAL_QUALITY) => {
  const f = { c, race: 0, kd: 'n', wp: -1, ...(sx === undefined ? {} : { sx }) };
  Object.assign(duel, { same: 1, lv: 50, q, f: [f, { c: 'm', race: 0, kd: 'n', wp: -1 }] });
  return f;
};

beforeEach(() => {
  resetHero();
  hero.by.w.sx = { ...WARRIOR };
  hero.by.a.sx = { ...ARCHER };
});

test('без f.sx и с f.sx = 0 свойств нет, хотя у героя они выбраны', () => {
  for (const sx of [undefined, 0]) {
    const f = make('w', sx);
    assert.deepEqual(buildFighter(f).R.sx, {});
    assert.deepEqual(fighterSpecials(f), []);
  }
});

test('f.sx = 1: свойства героя своего класса, щит только у воина', () => {
  const ids = c => Object.keys(buildFighter(make(c, 1)).R.sx).sort();
  assert.deepEqual(ids('w'), Object.values(WARRIOR).sort());
  assert.deepEqual(ids('a'), ['echo', 'mist']);
  assert.deepEqual(ids('m'), [], 'у мага ничего не выбрано');
});

test('число свойства растет с качеством бойца, а не героя', () => {
  hero.q = 0;
  for (const q of [SPECIAL_QUALITY, 10])
    assert.equal(buildFighter(make('w', 1, q)).R.sx.flask, itemSpecial('belt', q, hero.by.w).v);
});

test('ниже Mythic свойств нет, панель называет нужное качество', () => {
  const f = make('w', 1, SPECIAL_QUALITY - 1);
  assert.deepEqual(buildFighter(f).R.sx, {});
  assert.deepEqual(fighterSpecials(f), []);
  assert.match(specialButtons(0, f), /Откроются с Mythic/);
});

test('панель: список совпадает со свойствами в бою, отмечено, что в дуэли не действует', () => {
  const f = make('w', 1),
    list = fighterSpecials(f);
  assert.deepEqual(Object.fromEntries(list.map(x => [x.id, x.v])), buildFighter(f).R.sx);
  assert.deepEqual(list.filter(x => x.off).map(x => x.id), ['camp']);
  const html = specialButtons(0, f);
  for (const x of list) assert.ok(html.includes(x.n) && html.includes(x.d), x.n);
  assert.equal(html.split('в дуэли не действует').length - 1, 1);
  assert.match(specialButtons(0, make('m', 1)), /ничего не выбрано/);
  assert.doesNotMatch(specialButtons(0, make('w', 0)), /<li>|ничего не выбрано/);
});

test('новый выбор на вкладке героя меняет ключ, только если боец его берет', () => {
  make('w', 1);
  const before = specialsKey();
  hero.by.w.sx.neck = 'rot';
  assert.notEqual(specialsKey(), before);
  make('w', 0);
  const off = specialsKey();
  delete hero.by.w.sx.neck;
  assert.equal(specialsKey(), off);
});

test('журнал тестов называет число действующих в дуэли свойств', () => {
  assert.match(fighterSummary(make('w', 1)), /, особых свойств: 3$/);
  assert.doesNotMatch(fighterSummary(make('w', 0)), /свойств/);
});
