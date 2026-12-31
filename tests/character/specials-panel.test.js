/**
 * Раздел "Настройка вещи": выбор особого свойства, запрет повтора, сброс и панель "Было - стало".
 */
import '../helpers/browser.js';
import { resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { changedSlots, itemPropsActions, resetAll, resetSlot } from '../../src/character/features/item-props/actions.js';
import { compareHeroes } from '../../src/character/features/item-props/diff.js';
import { calcBuild, currentBuild } from '../../src/character/rules/compare.js';
import { hero } from '../../src/character/state.js';

const { sx } = itemPropsActions;
const chosen = () => hero.by[hero.cls].sx ?? {};
const now = () => calcBuild(currentBuild());

beforeEach(() => resetHero());

test('свойство ставится, меняется и убирается пустым id', () => {
  sx('belt', 'flask');
  assert.equal(chosen().belt, 'flask');
  sx('belt', 'opening');
  assert.equal(chosen().belt, 'opening');
  sx('belt', '');
  assert.equal(chosen().belt, undefined);
});

test('чужое слоту свойство и повтор на второй серьге не ставятся', () => {
  sx('belt', 'riposte');
  assert.equal(chosen().belt, undefined);
  sx('ear1', 'echo');
  sx('ear2', 'echo');
  assert.deepEqual(chosen(), { ear1: 'echo' });
});

test('слот со свойством считается измененным, сброс убирает свойство', () => {
  sx('cloak', 'mist');
  sx('neck', 'rot');
  assert.deepEqual(changedSlots().sort(), ['cloak', 'neck']);
  resetSlot('cloak');
  assert.deepEqual(changedSlots(), ['neck']);
  resetAll();
  assert.deepEqual(changedSlots(), []);
});

test('панель "Было - стало" сообщает о новом свойстве, числа героя прежние', () => {
  const before = now();
  sx('ring1', 'fury');
  const { rows, effects } = compareHeroes(before, now());
  assert.deepEqual(rows, []);
  assert.match(JSON.stringify(effects), /Нарастающая ярость/);
});
