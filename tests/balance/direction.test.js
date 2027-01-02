/**
 * Направление правок: какое число мастерской что меняет у героя, а что обязано остаться прежним.
 */
import { heroAt, resetHero } from '../helpers/hero.js';
import { withOverrides } from '../helpers/balance.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FIELD_BY_ID } from '../../src/balance/fields.js';
import { SET_SLOTS } from '../../src/character/data/slots.js';
import { hero } from '../../src/character/state.js';

const TOTALS = ['atk', 'hp', 'mp', 'pd', 'md', 'pdr', 'mdr', 'hpr', 'mpr'];

/* [id поля, что растет, что падает]. Остальные итоги воина 50 уровня не меняются */
const EFFECTS = [
  ['hpv', 'hp'],
  ['mpv', 'mp'],
  ['vpd', 'pd pdr'],
  ['smd', 'md mdr'],
  ['start', 'atk hp mp pd md pdr mdr'],
  ['perlv', 'atk hp mp pd md pdr mdr'],
  ['rk', 'atk hp mp pd md pdr mdr'],
  ['nl', '', 'atk hp mp hpr mpr'],
  ['wd', 'atk'],
  ['kd', '', 'pdr mdr'],
  ['full', '', 'hpr mpr'],
  ['w.dmg', 'atk'],
  ['w.hp', 'hp'],
  ['w.def', 'pd md pdr mdr'],
  ['w.pd', 'pd pdr'],
  ['w.md', 'md mdr'],
  ['w.str', 'atk', 'hp mp pd md pdr mdr'],
  ['w.vit', 'hp pd pdr', 'atk mp md mdr'],
  ['w.spi', 'mp md mdr', 'atk hp pd pdr'],
  ['armor.plate', 'hp'],
  ['sec.dmf', 'atk'],
  ['sec.hpf', 'hp'],
  ['sec.mpf', 'mp'],
  ['sec.rgn', 'hpr mpr'],
];

/* Одно поле делает героя сильнее в одной доп. характеристике на ту же величину */
const DIRECT = [
  ['cr', 'cr', 'w'],
  ['cd', 'cd', 'w'],
  ['acc', 'acc', 'w'],
  ['w.eva', 'eva', 'w'],
  ['w.par', 'par', 'w'],
  ['a.eva', 'eva', 'a'],
  ['m.eva', 'eva', 'm'],
  ['race.0.w', 'blk', 'w'],
  ['race.0.a', 'cd', 'a'],
];

test('правка меняет только свои итоги и в нужную сторону', () => {
  resetHero();
  /* маны среди стандартных характеристик нет: она поставлена на плащ */
  hero.by.w.p = { cloak: ['mpf', 'rlt', 'eva', 'hpf'] };
  const a = heroAt('w');
  for (const [id, up = '', down = ''] of EFFECTS) {
    const p = FIELD_BY_ID[id];
    assert.ok(p, `нет поля ${id}`);
    const v = id === 'nl' ? 0 : Math.max(p.def + p.st, p.def * 1.3),
      b = withOverrides({ [id]: v }, () => heroAt('w'));
    for (const k of TOTALS) {
      const expected = up.split(' ').includes(k) ? 1 : down.split(' ').includes(k) ? -1 : 0;
      assert.equal(Math.sign(b[k] - a[k]), expected, `${id} ${p.def} -> ${v}: ${k} было ${a[k]}, стало ${b[k]}`);
    }
  }
});

test('прибавка к базе и расе доходит до героя целиком', () => {
  resetHero();
  for (const [id, stat, c] of DIRECT) {
    const p = FIELD_BY_ID[id];
    assert.ok(p, `нет поля ${id}`);
    const a = heroAt(c),
      b = withOverrides({ [id]: p.def + 7 }, () => heroAt(c));
    assert.ok(Math.abs(b.v[stat] - a.v[stat] - 7) < 1e-9, `${id}: ${stat} было ${a.v[stat]}, стало ${b.v[stat]}`);
  }
});

test('первая доп. характеристика слота меняется в мастерской', () => {
  resetHero();
  const a = heroAt('w');
  withOverrides({ 'pool.head.0': 'cd' }, () => {
    const b = heroAt('w');
    assert.ok(b.v.cr < a.v.cr && b.v.cd > a.v.cd);
  });
});

test('бонусы всех сетов берутся из полей мастерской', () => {
  resetHero();
  const ids = Object.keys(FIELD_BY_ID).filter(id => /^set\.\w\.\d\.\d$/.test(id));
  for (const id of ids) {
    const [, c, kind] = id.split('.'),
      by = { ...hero.by[c], k: Object.fromEntries(SET_SLOTS.map(s => [s, kind])) },
      look = () => JSON.stringify(Object.values(heroAt(c, 50, 7, 0, by).src).map(x => x.map(y => y[1])));
    assert.notEqual(withOverrides({ [id]: FIELD_BY_ID[id].def + 5 }, look), look(), id);
  }
  assert.ok(ids.length > 0, 'поля сетов не нашлись');
});
