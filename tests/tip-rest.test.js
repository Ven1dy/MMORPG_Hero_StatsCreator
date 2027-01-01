/**
 * Задержка наведения: карточка открывается, только когда мышь задержалась на элементе.
 */
import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import { createRest, REST_DELAY } from '../src/items/tip-rest.js';

const at = (clientX, clientY = 0) => ({ clientX, clientY });
const cell = () => ({ isConnected: true });
let opened, rest;
const open = el => opened.push(el);

mock.timers.enable({ apis: ['setTimeout'] });
beforeEach(() => {
  opened = [];
  rest = createRest();
});

test('мышь стоит на вещи: карточка открывается один раз и не раньше срока', () => {
  const a = cell();
  rest.wait(a, at(0), open);
  mock.timers.tick(REST_DELAY - 1);
  assert.deepEqual(opened, []);
  mock.timers.tick(1);
  assert.deepEqual(opened, [a]);
  mock.timers.tick(REST_DELAY * 5);
  assert.equal(opened.length, 1);
});

test('мышь пролетает над вещами: открывается только та, где она остановилась', () => {
  const row = Array.from({ length: 6 }, cell);
  row.forEach((el, i) => {
    rest.wait(el, at(i * 50), open);
    mock.timers.tick(REST_DELAY / 2);
  });
  mock.timers.tick(REST_DELAY);
  assert.deepEqual(opened, [row[5]]);
});

test('движение внутри вещи начинает отсчет заново, дрожание руки - нет', () => {
  const a = cell();
  rest.wait(a, at(0), open);
  mock.timers.tick(REST_DELAY - 10);
  rest.wait(a, at(30), open);
  mock.timers.tick(REST_DELAY - 10);
  assert.deepEqual(opened, []);
  rest.wait(a, at(32), open);
  mock.timers.tick(10);
  assert.deepEqual(opened, [a]);
});

test('ушли с вещи или она исчезла при перерисовке: карточки нет', () => {
  const [a, b] = [cell(), cell()];
  rest.wait(a, at(0), open);
  assert.ok(rest.waits(a));
  rest.cancel();
  assert.ok(!rest.waits(a));
  mock.timers.tick(REST_DELAY);
  rest.wait(b, at(0), open);
  b.isConnected = false;
  mock.timers.tick(REST_DELAY);
  assert.deepEqual(opened, []);
});
