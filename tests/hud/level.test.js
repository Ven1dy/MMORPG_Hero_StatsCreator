/**
 * Игровой экран, опыт и вид: остаток переходит на следующий уровень, цепочка заданий дает новый уровень, вид берется из адреса.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { pickLook } from '../../hud/js/core/look.js';
import { REWARD, START_LEVEL, needFor } from '../../hud/js/data/level.js';
import { MAIN, SIDE } from '../../hud/js/data/quests.js';
import { createLevel, expFacts } from '../../hud/js/game/level.js';

test('остаток опыта переходит на следующий уровень', () => {
  const hero = createLevel({ level: 40, exp: needFor(40) - 100 });
  const seen = [];
  hero.on('level', x => seen.push(x.level));
  hero.gain(99);
  assert.deepEqual([hero.level, seen.length], [40, 0]);
  hero.gain(500);
  assert.deepEqual([hero.level, hero.exp, hero.need], [41, 499, needFor(41)]);
  assert.deepEqual(seen, [41]);
});

test('большая награда поднимает несколько уровней, опыт не теряется', () => {
  const hero = createLevel({ level: 40, exp: 0 });
  hero.gain(needFor(40) + needFor(41) + 7);
  assert.deepEqual([hero.level, hero.exp], [42, 7]);
});

test('числа для подсказки: доля, целые проценты и остаток', () => {
  assert.deepEqual(expFacts({ exp: 115200, need: 180000 }), { part: 0.64, percent: 64, rest: 64800 });
  assert.equal(expFacts({ exp: 179999, need: 180000 }).percent, 99);
});

test('вся цепочка заданий дает новый уровень', () => {
  const hero = createLevel();
  hero.gain(MAIN.length * REWARD.main + SIDE.length * REWARD.side);
  assert.ok(hero.level > START_LEVEL);
});

test('вид: адрес важнее сохраненного, неизвестное имя пропускается', () => {
  assert.equal(pickLook('', null), 'round');
  assert.equal(pickLook('', 'square'), 'square');
  assert.equal(pickLook('?style=round', 'square'), 'round');
  assert.equal(pickLook('?style=oval', 'square'), 'square');
});
