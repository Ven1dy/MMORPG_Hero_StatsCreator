/**
 * Качество графики: выбор, запись в браузер, пределы четкости и определение мощной видеокарты.
 */
import { readRecord } from '../helpers/browser.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { graphics, isStrongCard, onGraphics, reportCard, setGraphics } from '../../src/core/graphics.js';
import { keepPace, makePace } from '../../src/stage3d/render/pace.js';

test('выбор записывается, сцены узнают о смене, неизвестное значение дает "Авто"', () => {
  assert.equal(graphics().mode, 'auto');
  const seen = [],
    stop = onGraphics(g => seen.push(g.mode));
  setGraphics('high');
  setGraphics('high');
  assert.deepEqual(readRecord('mmo-view-v1'), { graphics: 'high' });
  setGraphics('ultra');
  stop();
  setGraphics('low');
  assert.deepEqual(seen, ['high', 'auto']);
  setGraphics('auto');
});

test('мощная видеокарта включает все эффекты только в режиме "Авто"', () => {
  assert.equal(graphics().effects, 1);
  reportCard('ANGLE (Intel, Intel(R) Graphics (0x0000A7AC) Direct3D11)');
  assert.equal(graphics().effects, 1);
  reportCard('ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11)');
  assert.equal(graphics().effects, 2);
  setGraphics('low');
  assert.equal(graphics().effects, 0);
  setGraphics('auto');
  assert.equal(isStrongCard('Google SwiftShader'), false);
});

test('ступень четкости не выходит за пределы выбранной графики', () => {
  const p = makePace(),
    slow = (detail, limits) => {
      for (let i = 0; i < 400; i++) detail = keepPace(p, detail, 60, limits);
      return detail;
    };
  assert.equal(slow(0, { best: 0, worst: 1 }), 1);
  assert.equal(slow(0, { best: 0, worst: 3 }), 3);
  assert.equal(keepPace(p, 0, 16, { best: 3, worst: 3 }), 3);
});
