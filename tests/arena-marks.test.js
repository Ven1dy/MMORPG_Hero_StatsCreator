/**
 * Следы ударов на полу и свет вспышек: считаются из журнала, число ограничено, перемотка дает тот же кадр.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MARK_LIFE, MARK_LIMIT, markPower, planMarks } from '../src/duel/features/arena/live/marks.js';
import { SKILLS, STAFF_SPELLS } from '../src/duel/engine/skills.js';
import { flashAt } from '../src/stage3d/arena/fx/flash.js';

const METEOR = SKILLS.m.big[0],
  FIRE = STAFF_SPELLS[2],
  hit = (t, o = {}) => ({ i: 0, k: 'dmg', n: METEOR, t, ...o }),
  still = () => [-1, 1];

test('след остается от метеорита всегда, от обычного заклинания - только после крита', () => {
  const kinds = log => planMarks(log, still).map(m => m.kind);
  assert.deepEqual(kinds([hit(1)]), ['scorch']);
  assert.deepEqual(kinds([hit(1, { k: 'miss' })]), ['scorch']);
  assert.deepEqual(kinds([hit(1, { n: FIRE })]), []);
  assert.deepEqual(kinds([hit(1, { n: FIRE, cr: 1 })]), ['scorch']);
  assert.deepEqual(kinds([hit(1, { n: FIRE, cr: 1, k: 'miss' })]), []);
  assert.deepEqual(kinds([{ i: 0, k: 'heal', n: 'Лечение', t: 1 }]), []);
});

test('след лежит там, где стояла цель, повтор в то же место его не удваивает', () => {
  const [m] = planMarks([hit(2)], t => [-t, t]);
  assert.equal(m.x, 2);
  assert.equal(planMarks([hit(1), hit(1.5)], still).length, 1);
  assert.equal(planMarks([hit(1), hit(9)], still).length, 2);
});

test('одновременно видно не больше предела', () => {
  const log = Array.from({ length: 60 }, (_, k) => hit(k * 0.6)),
    list = planMarks(log, t => [0, t * 3]);
  assert.equal(list.length, 60);
  for (let t = 0; t < 50; t += 0.05) assert.ok(list.filter(m => markPower(m, t) > 0).length <= MARK_LIMIT + 1, `секунда ${t}`);
});

test('сила следа зависит только от секунды боя и гаснет до нуля', () => {
  const [m] = planMarks([hit(1)], still);
  assert.equal(markPower(m, 0.99), 0);
  assert.equal(markPower(m, 2), 1);
  assert.ok(markPower(m, MARK_LIFE) < 1);
  assert.equal(markPower(m, 1 + MARK_LIFE), 0);
  assert.deepEqual(planMarks([hit(1)], still), [m]);
});

test('из нескольких вспышек берется самая сильная, после нее свет гаснет', () => {
  const log = [hit(1, { n: SKILLS.w.hit[0] }), hit(1)],
    f = flashAt(log, 1.01, 1);
  assert.equal(f.color, 'fire');
  assert.equal(f.floor, true);
  assert.equal(flashAt(log, 1.01, 0), null);
  assert.equal(flashAt(log, 0.9, 1), null);
  assert.equal(flashAt(log, 5, 1), null);
  assert.ok(flashAt(log, 1.4, 1).power < f.power);
});
