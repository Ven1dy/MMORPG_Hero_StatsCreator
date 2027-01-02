/**
 * Игровой экран, подгонка под окно: интерфейс помещается целиком, сцена закрывает окно без полей и стоит по центру.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { fitSize } from '../../hud/js/core/fit.js';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} и ${b}`);

test('интерфейс занимает окно целиком и не меньше кадра 1920x1080', () => {
  for (const [w, h] of [[1920, 1080], [1366, 650], [1024, 768], [2560, 1080], [3840, 2160]]) {
    const f = fitSize(w, h);
    near(f.width * f.scale, w);
    near(f.height * f.scale, h);
    assert.ok(f.width > 1919.99 && f.height > 1079.99);
  }
});

test('сцена закрывает окно и центрирована', () => {
  for (const [w, h] of [[1920, 1080], [1366, 650], [1024, 768], [2560, 1080]]) {
    const f = fitSize(w, h);
    assert.ok(f.left <= 1e-6 && f.top <= 1e-6);
    near(f.left * 2 + 1920 * f.cover, w);
    near(f.top * 2 + 1080 * f.cover, h);
  }
});
