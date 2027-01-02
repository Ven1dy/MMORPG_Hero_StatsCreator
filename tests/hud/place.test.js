/**
 * Игровой экран, расстановка: часть не выходит за экран, рамка тянется за любую сторону, подсказка находит место, лишнее в сохраненном пропускается.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { aroundAll, cleanPlaces, keepInside, pullBox, scaleBox, spreadGroups, tipPlace } from '../../hud/js/core/place.js';
import { BLOCKS, GROUPS } from '../../hud/js/data/blocks.js';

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

test('пропорциональный размер: противоположный угол стоит на месте', () => {
  const free = { min: 0.5, max: 3 };
  const big = scaleBox(BOX, 'se', [75, 100], free, { width: 3000, height: 3000 });
  assert.deepEqual(big, { ratio: 1.25, left: 1000, top: 500, right: 1375, bottom: 1000 });
  const small = scaleBox(BOX, 'nw', [150, 200], free, SCREEN);
  assert.deepEqual(small, { ratio: 0.5, left: 1150, top: 700, right: 1300, bottom: 900 });
  /* Дальше границы и дальше экрана не растет */
  assert.equal(scaleBox(BOX, 'nw', [900, 900], free, SCREEN).ratio, 0.5);
  assert.equal(scaleBox(BOX, 'se', [900, 900], free, SCREEN).bottom, 1080);
});

test('боковая сторона сохраняет середину по высоте, у края экрана прижимается', () => {
  const row = { left: 620, top: 1000, right: 1220, bottom: 1050 };
  assert.deepEqual(scaleBox(row, 'e', [120, 0], { min: 0.6, max: 2 }, SCREEN), { ratio: 1.2, left: 620, top: 995, right: 1340, bottom: 1055 });
  assert.equal(scaleBox(row, 'w', [-600, 0], { min: 0.6, max: 2 }, SCREEN).bottom, 1075);
  assert.equal(scaleBox({ ...row, top: 1028, bottom: 1078 }, 'e', [300, 0], { min: 0.6, max: 2 }, SCREEN).bottom, 1080);
});

test('общая рамка охватывает все части', () => {
  assert.deepEqual(aroundAll([BOX, { left: 20, top: 600, right: 1100, bottom: 950 }]), { left: 20, top: 500, right: 1300, bottom: 950 });
});

test('группы состоят из известных частей, прежнее место блока достается каждой', () => {
  const ids = new Set(BLOCKS.map(b => b.id));
  for (const g of GROUPS) assert.ok(!ids.has(g.id) && g.of.every(id => ids.has(id)), g.id);
  const was = { panels: { x: 10, y: -20 }, row1: { x: 1, y: 1, k: 2 }, chat: { x: 3 }, foe: { x: 0, y: 0 } };
  assert.deepEqual(spreadGroups(was, GROUPS), { row1: { x: 1, y: 1, k: 2 }, row2: { x: 10, y: -20 }, row3: { x: 10, y: -20 }, chat: { x: 3 } });
});
