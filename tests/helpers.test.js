/**
 * Проверка самих помощников: заглушка браузера, сравнение контрольных чисел, временная подмена.
 */
import { addElement, clearBrowser, readRecord, saveRecord } from './helpers/browser.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { describeChanges, flatten } from './helpers/snapshot.js';
import { withRandom, withValue } from './helpers/temporary.js';
import { readJson, writeJson } from '../src/core/storage.js';

test('память браузера: запись, чтение, испорченная запись', () => {
  writeJson('a', { b: 1 });
  assert.deepEqual(readRecord('a'), { b: 1 });
  assert.deepEqual(readJson('a'), { b: 1 });
  saveRecord('a', '{нет');
  assert.equal(readJson('a'), null);
  assert.equal(readJson('нет такого'), null);
  addElement('x').textContent = 'текст';
  assert.equal(document.getElementById('x').textContent, 'текст');
  clearBrowser();
  assert.equal(localStorage.length, 0);
  assert.equal(document.getElementById('x'), null);
});

test('отличия контрольных чисел описаны словами', () => {
  const was = flatten({ 'Воин 50': { Урон: 100, Здоровье: 2000 }, Старое: 1 });
  const now = flatten({ 'Воин 50': { Урон: 110, Здоровье: 2000 }, Новое: 2 });
  assert.deepEqual(describeChanges(was, was), []);
  assert.deepEqual(describeChanges(was, now), [
    'Воин 50 / Урон: было 100, стало 110',
    'Старое: было 1, теперь такого числа нет',
    'Новое: раньше не было, стало 2',
  ]);
  assert.throws(() => flatten({ Урон: NaN }), /Урон: получилось NaN/);
});

test('подмена значения и случая снимается даже после ошибки', () => {
  const data = { n: 1 };
  assert.throws(() => withValue(data, 'n', 2, () => assert.fail('сбой')));
  assert.equal(data.n, 1);
  const real = Math.random;
  const roll = () => [Math.random(), Math.random()];
  assert.deepEqual(withRandom(5, roll), withRandom(5, roll));
  assert.notDeepEqual(withRandom(5, roll), withRandom(6, roll));
  assert.equal(Math.random, real);
});
