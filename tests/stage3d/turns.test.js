/**
 * Очередь обновления отражения и теней: в кадре не больше одного лишнего прохода, ничего не пропущено.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planFrame } from '../../src/stage3d/render/turns.js';

const frames = o => [0, 1, 2, 3].map(n => Object.keys(planFrame(n, o)).filter(k => planFrame(n, o)[k]));

test('герой стоит: в каждом кадре обновляется что-то одно, за четыре кадра - все', () => {
  assert.deepEqual(frames({}), [['mirror'], ['heroShadow'], ['mirror'], ['floorShadow']]);
});

test('героя поворачивают: обе тени обновляются через кадр', () => {
  const list = frames({ turning: true });
  for (const k of ['heroShadow', 'floorShadow']) assert.equal(list.filter(x => x.includes(k)).length, 2);
});

test('зал рисуется, только если сдвинулась камера, а новый набор обновляет все сразу', () => {
  assert.equal(frames({ moved: true }).flat().filter(k => k === 'still').length, 2);
  for (const x of frames({ all: true })) assert.equal(x.length, 4);
});
