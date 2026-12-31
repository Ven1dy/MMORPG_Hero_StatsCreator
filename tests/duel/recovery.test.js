/**
 * Восстановление, лечение от ударов, отражение и превращение героя в бойца.
 */
import { actAlone, arenaFighter, CLASS_LIST, isNear, placeAt, plainFighter, startBattle } from './battle.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SET_SLOTS } from '../../src/character/data/slots.js';
import { WEAPON_SPEED } from '../../src/character/data/weapons.js';
import { heal } from '../../src/duel/engine/health.js';
import { strike } from '../../src/duel/engine/strike.js';

const near = (a, b, label) => assert.ok(isNear(a, b), `${label}: ${a}, а нужно ${b}`);

const face = (v = {}, enemy = {}, more = {}) =>
  placeAt(startBattle(plainFighter('w', { v, ...more }), plainFighter('a', { v: enemy })), 2);

test('здоровье и мана восстанавливаются порцией раз в 10 с и не выше запаса', () => {
  const battle = face({ heal: 20 }, {}, { hpr: 2, mpr: 3 });
  const f = battle.fighters[0];
  Object.assign(f, { hp: 1000, mp: 1000, stun: 1e9 });
  actAlone(battle, 9.8);
  assert.deepEqual([f.hp, f.mp], [1000, 1000]);
  actAlone(battle, 0.4);
  near(f.hp, 1000 + 2000 * 1.2, 'здоровье с силой лечения');
  near(f.mp, 4000, 'мана');
  actAlone(battle, 10);
  near(f.st.reg, 4800, 'за два раза');
  Object.assign(f, { hp: f.d.hpM - 1, mp: f.d.mpM - 1 });
  actAlone(battle, 10);
  assert.deepEqual([f.hp, f.mp], [f.d.hpM, f.d.mpM]);
});

test('исходящее лечение усиливает лечение, но не восстановление', () => {
  const battle = face({ heal: 10, hout: 50 });
  const f = battle.fighters[0];
  f.hp = 1000;
  heal(battle, f, 100);
  near(f.st.heal, 165, 'лечение');
  heal(battle, f, 100, 'reg');
  near(f.st.reg, 110, 'восстановление');
});

test('вампиризм, здоровье за удар, кража маны и отражение считаются от нанесенного урона', () => {
  const hit = (v, enemy) => {
    const battle = face(v, enemy);
    const f = battle.fighters[0];
    Object.assign(f, { hp: 50000, mp: 50000 });
    strike(battle, f, 1, 'Проверка');
    return [f.hp - 50000, f.mp - 50000];
  };
  assert.deepEqual(hit({}, {}), [0, 0]);
  near(hit({ ls: 10 }, {})[0], 50, 'вампиризм');
  near(hit({ hph: 7 }, {})[0], 7, 'здоровье за удар');
  near(hit({ mst: 10 }, {})[1], 50, 'кража маны');
  near(hit({}, { thr: 20 })[0], -100, 'отражение');
  near(hit({}, { thr: 20, tgh: 50 })[0], -50, 'отражается то, что прошло');
});

test('боец получает от героя запас, урон, защиту и скорость оружия', () => {
  for (const c of CLASS_LIST)
    for (let wp = 0; wp < 5; wp++) {
      const d = arenaFighter(c, '0', wp);
      const { R } = d;
      assert.deepEqual([d.c, d.hpM, d.mpM, d.atk, d.pd, d.md], [c, R.hp, R.mp, R.atk, R.pd, R.md]);
      assert.equal(d.wp, wp);
      assert.equal(d.sp, WEAPON_SPEED[c][wp]);
      assert.equal(d.v, R.v);
    }
});

test('сеты, тройка и вещи с боссов доходят до бойца только на 50 уровне с нужным качеством', () => {
  for (const c of CLASS_LIST) {
    for (const kd of ['0', '1', '2']) {
      const d = arenaFighter(c, kd, 1);
      assert.ok(d.S(kd, 6) && !d.S((+kd + 1) % 3, 1), `${c}, сет ${kd}`);
      assert.deepEqual([d.tr, d.B], [false, {}]);
    }
    const boss = arenaFighter(c, 'b', 1);
    assert.equal(boss.tr, true);
    assert.deepEqual(Object.keys(boss.B).sort(), [...SET_SLOTS].sort());
    for (const [l, q] of [[49, 7], [50, 5]])
      for (const kd of ['0', 'b']) {
        const weak = arenaFighter(c, kd, 1, l, q);
        assert.deepEqual([weak.wp, weak.tr, weak.B, weak.S(0, 1)], [-1, false, {}, false], `${c} ${l} ур.`);
      }
  }
});
