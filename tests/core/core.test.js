/**
 * Общее ядро: ограничение и смешивание чисел, случайное целое, числа и слова по-русски.
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withRandom, withValue } from '../helpers/temporary.js';
import { assetUrl } from '../../src/core/dom.js';
import { clamp, lerp, randomInt } from '../../src/core/math.js';
import { RUNES } from '../../src/core/runes.js';
import { capitalize, formatFixed, formatNumber, percent, plural } from '../../src/core/text.js';

/* Разделитель тысяч в ru-RU - неразрывный пробел */
const plain = s => s.replace(/\s/g, ' ');

test('clamp и lerp', () => {
  assert.deepEqual([-5, 0, 3, 10, 99].map(v => clamp(v, 0, 10)), [0, 0, 3, 10, 10]);
  assert.deepEqual([0, 0.5, 1].map(k => lerp(10, 20, k)), [10, 15, 20]);
});

test('randomInt включает обе границы и не выходит за них', () => {
  withRandom(4, () => {
    const seen = new Set(Array.from({ length: 500 }, () => randomInt(2, 5)));
    assert.deepEqual([...seen].sort(), [2, 3, 4, 5]);
  });
  withValue(Math, 'random', () => 0, () => assert.equal(randomInt(2, 5), 2));
  withValue(Math, 'random', () => 0.999999, () => assert.equal(randomInt(2, 5), 5));
});

test('склонение по числу', () => {
  const word = n => plural(n, 'вещь', 'вещи', 'вещей');
  assert.deepEqual([1, 21, 101].map(word), Array(3).fill('вещь'));
  assert.deepEqual([2, 4, 33, 102].map(word), Array(4).fill('вещи'));
  assert.deepEqual([0, 5, 11, 12, 14, 19, 111, 20].map(word), Array(8).fill('вещей'));
});

test('числа по-русски', () => {
  assert.equal(plain(formatFixed(1234.56, 1)), '1 234,6');
  assert.equal(plain(formatFixed(10000)), '10 000');
  assert.equal(formatNumber(2), '2');
  assert.equal(formatNumber(2.04), '2', 'дробь меньше 0,05 не показывается');
  assert.equal(formatNumber(2.25), '2,3');
  assert.equal(percent(0.256), '26%');
  assert.equal(capitalize('меч'), 'Меч');
});

test('адрес картинки полный, рун десять', () => {
  assert.equal(assetUrl('img/gear'), 'http://localhost/img/gear');
  assert.equal(new Set(RUNES).size, 10);
});
