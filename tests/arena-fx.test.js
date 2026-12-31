/**
 * Эффекты 3D-боя: вид удара по журналу, полет снаряда, окно журнала, память о местах бойцов.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SKILLS, STAFF_SPELLS } from '../src/duel/engine/skills.js';
import { FEET, TIP, makeHistory } from '../src/stage3d/arena/fx/history.js';
import { kindOf, targetOf, twinIndex } from '../src/stage3d/arena/fx/kinds.js';
import { MISS_TIME, approach, chance, firstSince, flightPhase, phase, pulse } from '../src/stage3d/arena/fx/timing.js';

const shot = (o = {}) => ({ i: 0, k: 'dmg', n: 'Выстрел', from: 1, t: 1.25, ...o });

test('каждое умение движка имеет свой вид эффекта', () => {
  const kind = n => kindOf({ k: 'dmg', n });
  assert.deepEqual(STAFF_SPELLS.map(kind), ['bolt', 'ice', 'fire', 'void', 'beam']);
  assert.equal(kind(SKILLS.a.hit[0]), 'arrow');
  assert.equal(kind(SKILLS.a.aim[0]), 'aim');
  assert.equal(kind(SKILLS.m.big[0]), 'meteor');
  assert.equal(kind(SKILLS.m.nova[0]), 'nova');
  for (const k of ['hit', 'dash', 'heavy']) assert.equal(kind(SKILLS.w[k][0]), 'blade');
});

test('урон со временем узнается в обеих записях журнала, а лечение и усиление ударом не считаются', () => {
  assert.equal(kindOf({ k: 'dot', n: 'Яд' }), 'dot');
  assert.equal(kindOf({ k: 'dmg', x: 'dot', n: 'Яд' }), 'dot');
  for (const k of ['heal', 'buff', 'ctl', 'dash', 'jump']) assert.equal(kindOf({ k, n: 'Рывок' }), null);
  assert.equal(targetOf({ i: 0 }), 1);
  assert.equal(targetOf({ i: 1 }), 0);
});

test('снаряд летит от выстрела до попадания и исчезает в момент удара', () => {
  const s = shot();
  assert.equal(flightPhase(s, 0.99), -1);
  assert.equal(flightPhase(s, 1), 0);
  assert.ok(Math.abs(flightPhase(s, 1.125) - 0.5) < 1e-9);
  assert.ok(flightPhase(s, 1.2499) > 0.99);
  assert.equal(flightPhase(s, 1.25), -1);
});

test('промах летит дальше цели и тоже исчезает', () => {
  const s = shot({ k: 'miss' });
  assert.ok(flightPhase(s, 1.3) > 1);
  assert.equal(flightPhase(s, 1.26 + MISS_TIME), -1);
});

test('окно журнала начинается с первой записи не раньше заданной секунды', () => {
  const log = [0, 1, 1, 2, 5].map(t => ({ t }));
  assert.equal(firstSince(log, -1), 0);
  assert.equal(firstSince(log, 1), 1);
  assert.equal(firstSince(log, 1.5), 3);
  assert.equal(firstSince(log, 9), 5);
  assert.equal(firstSince([], 1), 0);
});

test('одновременные стрелы одного бойца получают разные номера', () => {
  const list = [shot({ t: 1 }), shot(), shot({ i: 1 }), shot(), shot()];
  assert.deepEqual(list.map((s, k) => twinIndex(list, k)), [0, 0, 0, 1, 2]);
});

test('фазы держатся в пределах от 0 до 1 и гаснут к концу', () => {
  assert.equal(phase(5, 1, 2), 1);
  assert.equal(phase(0, 1, 2), 0);
  assert.equal(pulse(0), 0);
  assert.equal(pulse(1), 0);
  for (let k = 0; k <= 1; k += 0.01) assert.ok(pulse(k) >= 0 && pulse(k) <= 1);
});

test('сила состояния не зависит от частоты кадров и стоит на паузе', () => {
  const run = (dt, n) => {
    let v = 0;
    for (let i = 0; i < n; i++) v = approach(v, 1, dt, 0.4);
    return v;
  };
  assert.ok(Math.abs(run(0.05, 4) - run(0.01, 20)) < 1e-9);
  assert.equal(approach(0.3, 1, 0, 0.4), 0.3);
  assert.equal(approach(0.05, 0, 0.1, 0.4), 0);
});

test('случайность постоянна для одной записи журнала', () => {
  assert.equal(chance(7, 3), chance(7, 3));
  assert.notEqual(chance(7, 3), chance(8, 3));
  for (let i = 0; i < 200; i++) assert.ok(chance(i, i * 2) >= 0 && chance(i, i * 2) < 1);
});

test('память о местах: точка между записями, место до телепорта, пауза не портит след', () => {
  const h = makeHistory(),
    at = x => ({ x, y: 0, z: 0 }),
    out = at(0);
  assert.equal(h.at(1, TIP, out), false);
  for (let i = 0; i <= 20; i++) h.add(i / 20, at(i), at(0), at(i < 10 ? 3 : -5));
  for (let i = 0; i < 50; i++) h.add(1, at(99), at(0), at(99));
  h.at(0.525, TIP, out);
  assert.ok(Math.abs(out.x - 10.5) < 1e-6);
  h.at(5, TIP, out);
  assert.equal(out.x, 20);
  h.before(0.5, FEET, out);
  assert.equal(out.x, 3);
  h.clear();
  assert.equal(h.before(1, FEET, out), false);
});
