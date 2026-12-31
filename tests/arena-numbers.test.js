/**
 * Места всплывающих чисел арены: рамки не перекрываются, не выходят за края, при нехватке места уходят самые давние.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findPlace, overlapOf, touch } from '../src/duel/features/arena/number-places.js';

const area = { left: 0, right: 800, top: 80 },
  box = (o = {}) => ({ x: 300, y: 300, w: 60, h: 20, ...o }),
  put = (b, taken, side = -1, a = area) => {
    const { dx, dy, drop } = findPlace(b, taken, a, 300, side);
    return { at: { ...b, x: b.x + dx * 300, y: b.y + dy * 300 }, drop };
  };

test('первое число стоит на обычном месте', () => {
  assert.deepEqual(findPlace(box(), [], area, 300, 1), { dx: 0, dy: 0, drop: [] });
});

test('двенадцать чисел подряд встают без перекрытий и внутри краев', () => {
  const taken = [];
  for (let t = 0; t < 12; t++) {
    const { at, drop } = put(box({ t }), taken);
    assert.equal(drop.length, 0);
    assert.ok(taken.every(o => !touch(o, at)));
    assert.ok(at.x - 30 >= area.left && at.x + 30 <= area.right && at.y - 10 >= area.top);
    taken.push(at);
  }
});

test('соседнее место ищется в стороне от соперника', () => {
  const wall = [-2, -1, 0, 1, 2].map(k => box({ y: 300 + k * 60, h: 60, t: 0 }));
  assert.ok(put(box(), wall, -1).at.x < 300);
  assert.ok(put(box(), wall, 1).at.x > 300);
});

test('свободного места нет: уступает самое давнее число', () => {
  const half = t => box({ t, x: t === 1 ? 150 : 450, w: 300, h: 900 }),
    { drop } = put(box({ w: 40 }), [half(1), half(2)], 1, { ...area, right: 600 });
  assert.deepEqual(drop.map(o => o.t), [1]);
});

test('числа сошедшихся бойцов разводятся на ширину перекрытия', () => {
  assert.equal(overlapOf([box()], [box({ x: 400 })]), 0);
  const need = overlapOf([box()], [box({ x: 320 })]);
  assert.ok(!touch(box({ x: 300 - need / 2 }), box({ x: 320 + need / 2 })));
});
