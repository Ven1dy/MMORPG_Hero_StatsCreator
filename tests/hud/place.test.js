/**
 * Игровой экран, расстановка: часть не выходит за экран, рамка тянется за любую сторону, подсказка находит место, лишнее в сохраненном пропускается.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanPlaces, keepInside, pullBox, tipPlace } from '../../hud/js/core/place.js';
import { BLOCKS } from '../../hud/js/data/blocks.js';

const SCREEN = { width: 1920, height: 1080 };
const BOX = { left: 1000, top: 500, right: 1300, bottom: 900 };
const LIMITS = { minW: 240, minH: 110, maxW: 640, maxH: 940, top: 40 };

test('сдвиг ограничен краями экрана', () => {
  assert.deepEqual(keepInside(BOX, [50, -60], SCREEN), [50, -60]);
  assert.deepEqual(keepInside(BOX, [5000, 5000], SCREEN), [620, 180]);
  assert.deepEqual(keepInside(BOX, [-5000, -5000], SCREEN), [-1000, -500]);
  assert.deepEqual(keepInside({ left: 10, top: 0, right: 2500, bottom: 50 }, [300, 0], SCREEN), [-10, 0]);
});

test('рамка тянется за угол, противоположный угол стоит на месте', () => {
  assert.deepEqual(pullBox(BOX, 'nw', [-100, -50], LIMITS, SCREEN), { ...BOX, left: 900, top: 450 });
  assert.deepEqual(pullBox(BOX, 'se', [100, 50], LIMITS, SCREEN), { ...BOX, right: 1400, bottom: 950 });
  assert.deepEqual(pullBox(BOX, 'n', [300, 20], LIMITS, SCREEN), { ...BOX, top: 520 });
});

test('размер рамки не выходит за границы и за экран', () => {
  const small = pullBox(BOX, 'nw', [900, 900], LIMITS, SCREEN);
  assert.deepEqual([small.right - small.left, small.bottom - small.top], [240, 110]);
  const big = pullBox(BOX, 'nw', [-5000, -5000], LIMITS, SCREEN);
  assert.deepEqual([big.left, big.top], [660, 40]);
  assert.equal(pullBox(BOX, 's', [0, 5000], LIMITS, SCREEN).bottom, 1080);
});

test('подсказка над панелями, у верхнего края - под ними', () => {
  const size = { width: 320, height: 120 };
  assert.deepEqual(tipPlace({ top: 880, bottom: 1050 }, 960, size, SCREEN), { left: 800, top: 744 });
  assert.deepEqual(tipPlace({ top: 20, bottom: 190 }, 960, size, SCREEN), { left: 800, top: 206 });
  assert.equal(tipPlace({ top: 880, bottom: 1050 }, 20, size, SCREEN).left, 8);
});

test('сохраненные места: чужие имена и не числа пропускаются', () => {
  const ids = BLOCKS.map(b => b.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(cleanPlaces({ chat: { x: 5, y: 'a', z: 1 }, other: { x: 1 }, menu: null }, ids), { chat: { x: 5 } });
  for (const bad of [null, 'text', 7, []]) assert.deepEqual(cleanPlaces(bad, ids), {});
});
