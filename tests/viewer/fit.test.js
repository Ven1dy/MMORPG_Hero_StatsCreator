/**
 * Просмотр 3D-модели: помост под модель и камера, с которой она видна целиком.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { frameOf, podiumRadius } from '../../src/stage3d/viewer/fit.js';

const TAN = Math.tan((13 * Math.PI) / 180);

test('помост шире опоры и не меньше трети высоты', () => {
  assert.ok(podiumRadius({ height: 1, radius: 1, foot: [0, 0, 0.6, 0.6] }) > Math.hypot(0.6, 0.6));
  assert.ok(podiumRadius({ height: 4, radius: 0.3, foot: [0, 0, 0.1, 0.1] }) >= 1.2);
});

test('помост не растет до размаха крыльев', () => {
  assert.ok(podiumRadius({ height: 3, radius: 5, foot: [0, 0, 0.5, 0.5] }) < 5);
});

test('верх, низ и бока модели попадают в кадр при любом наклоне и любой форме холста', () => {
  for (const [height, radius] of [[4, 0.4], [3, 4], [1, 0.6], [2, 2]])
    for (const pitch of [0, 0.16, 0.6])
      for (const aspect of [0.6, 1, 1.8]) {
        const podium = podiumRadius({ height, radius, foot: [0, 0, radius / 2, radius / 2] }),
          { distance, y } = frameOf({ height, radius, podium }, pitch, aspect, TAN),
          at = (h, side) => {
            const depth = distance - (h - y) * Math.sin(pitch);
            return [((h - y) * Math.cos(pitch)) / depth / TAN, side / depth / (TAN * aspect)];
          };
        for (const [h, side] of [[0, podium], [height, 0], [height / 2, radius]]) {
          const [v, u] = at(h, side);
          assert.ok(Math.abs(v) <= 1 && Math.abs(u) <= 1, `высота ${height}, радиус ${radius}, наклон ${pitch}, кадр ${aspect}: ${v}, ${u}`);
        }
      }
});
