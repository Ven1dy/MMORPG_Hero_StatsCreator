/**
 * Выбор доп. характеристик и типа брони: стандартный набор, ограничения, возврат к стандарту.
 */
import { heroAt, resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { ARMOR_TYPES, nativeArmor } from '../../src/character/data/armor-types.js';
import { CLASS_IDS } from '../../src/character/data/classes.js';
import { GAME } from '../../src/character/data/game.js';
import { SECONDARY } from '../../src/character/data/secondary.js';
import { CLASS_ONLY } from '../../src/character/data/slot-choices.js';
import { CLASS_POOLS } from '../../src/character/data/slot-pools.js';
import { armorOf, choicesFor, countSame, propsOf, setArmor, setProp, whyNot } from '../../src/character/rules/props.js';
import { hero, slotsFor } from '../../src/character/state.js';

beforeEach(() => resetHero());

test('выбор в каждом слоте: известные характеристики своего класса, без повторов', () => {
  for (const c of CLASS_IDS)
    for (const s of slotsFor(c)) {
      const list = choicesFor(c, s);
      assert.equal(new Set(list).size, list.length, `${c} ${s}`);
      for (const id of list) {
        assert.ok(id in SECONDARY, `${c} ${s}: ${id}`);
        assert.ok(!CLASS_ONLY[id] || CLASS_ONLY[id].includes(c), `${c} ${s}: ${id} не для этого класса`);
      }
      assert.deepEqual(list.slice(0, 4), CLASS_POOLS[c][s], 'стандартные идут первыми');
    }
});

test('своя характеристика ставится, стандартный набор не хранится', () => {
  const by = hero.by.w,
    standard = [...propsOf('w', 'head', by)],
    other = choicesFor('w', 'head').find(id => !standard.includes(id));
  setProp('w', 'head', 0, other, by);
  assert.deepEqual(propsOf('w', 'head', by), [other, ...standard.slice(1)]);
  setProp('w', 'head', 0, 'нет такой', by);
  assert.equal(propsOf('w', 'head', by)[0], other);
  setProp('w', 'head', 0, standard[0], by);
  assert.deepEqual(by.p, {});
});

test('чужие, неизвестные и повторные коды заменяются стандартными', () => {
  const pool = CLASS_POOLS.w.head;
  for (const row of [['cs', null, null, null], ['zzz', 'zzz', 'zzz', 'zzz'], [pool[1], pool[1], pool[1], pool[1]], []]) {
    const got = propsOf('w', 'head', { p: { head: row } });
    assert.deepEqual([...got].sort(), [...pool].sort(), JSON.stringify(row));
  }
});

test(`одна характеристика не больше чем на ${GAME.SAME} вещах`, () => {
  const by = hero.by.w,
    slots = slotsFor('w'),
    can = slots.filter(s => choicesFor('w', s).includes('cdr') && !propsOf('w', s, by).includes('cdr'));
  for (const s of can) {
    const why = whyNot('w', s, 0, 'cdr', by, slots);
    if (countSame('w', 'cdr', by, slots) < GAME.SAME) {
      assert.equal(why, '');
      setProp('w', s, 0, 'cdr', by);
      assert.match(whyNot('w', s, 1, 'cdr', by, slots), /Уже есть/);
    } else assert.match(why, /больше нельзя/);
  }
  assert.equal(countSame('w', 'cdr', by, slots), GAME.SAME);
});

test('тип брони: родной не хранится, доли защиты и бонус берутся из типа', () => {
  const by = hero.by.w,
    plate = heroAt('w', 50, 7);
  setArmor('w', 'chest', 'cloth', by);
  assert.equal(armorOf('w', 'chest', by), 'cloth');
  const cloth = heroAt('w', 50, 7);
  assert.ok(cloth.pd < plate.pd && cloth.md > plate.md);
  assert.equal(cloth.sum('cdr') - plate.sum('cdr'), ARMOR_TYPES.cloth.bonus[1]);
  setArmor('w', 'chest', nativeArmor('w'), by);
  assert.deepEqual(by.ar, {});
  assert.equal(armorOf('w', 'chest', { ar: { chest: 'неизвестный' } }), 'plate');
});
