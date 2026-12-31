/**
 * Контроль: оглушение, заморозка, замедление, корни, 4 секунды защиты после контроля.
 */
import { arenaFighter, isNear, placeAt, plainFighter, playOut, records, startBattle } from './battle.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CAPS } from '../../src/character/data/caps.js';
import { GAME } from '../../src/character/data/game.js';
import { buffTime, slow, stun } from '../../src/duel/engine/control.js';
import { move } from '../../src/duel/engine/resources.js';
import { snapshot, stepFighter } from '../../src/duel/engine/step.js';

/* Нападающий и цель на расстоянии удара; va и vb - их доп. характеристики */
const face = (a, b, va = {}, vb = {}) =>
  placeAt(startBattle(plainFighter(a, { v: va }), plainFighter(b, { v: vb })), 2.5);

test('оглушенный не бьет, не бежит, не тратит ману и не читает умения', () => {
  for (const c of ['w', 'a', 'm'])
    for (const meters of [2, 5, 18, 28]) {
      const battle = placeAt(startBattle(plainFighter(c), plainFighter('w')), meters);
      const [f, e] = battle.fighters;
      battle.time = 1;
      f.stun = 3;
      const before = [f.x, f.mp, e.hp, e.x, f.n];
      while (battle.time < 2.9) {
        battle.time += 0.05;
        stepFighter(battle, f);
        assert.equal(f.run, 0);
        assert.equal(f.cast, null);
      }
      assert.deepEqual([f.x, f.mp, e.hp, e.x, f.n], before, `${c}, ${meters} м`);
      assert.equal(battle.log.length, 0);
      while (battle.time < 6) {
        battle.time += 0.05;
        stepFighter(battle, f);
      }
      assert.ok(e.hp < before[2] || f.x !== before[0], `${c}, ${meters} м: после оглушения действует`);
    }
});

test('оглушение прерывает чтение и видно в кадре: 1 оглушение, 2 заморозка', () => {
  const battle = face('w', 'm');
  const e = battle.fighters[1];
  e.cast = { t: 1, n: 'Метеорит', f: () => assert.fail('чтение не прервано') };
  stun(battle, e, 1, 'Рывок');
  assert.equal(e.cast, null);
  assert.equal(snapshot(battle)[1][4], 1);
  const cold = face('m', 'w');
  stun(cold, cold.fighters[1], 2, 'Ледяная волна', 1);
  assert.equal(snapshot(cold)[1][4], 2);
  assert.equal(records(cold, 'ctl', 'Ледяная волна').length, 1);
});

test('после контроля 4 секунды защиты: новый контроль не проходит', () => {
  const battle = face('w', 'a');
  const e = battle.fighters[1];
  stun(battle, e, 1.5, 'Первый');
  assert.equal(e.stun, 1.5);
  for (const time of [0.5, 1.6, 3, 5.45]) {
    battle.time = time;
    stun(battle, e, 3, 'Рано');
    assert.equal(e.stun, 1.5, `на ${time} с`);
  }
  battle.time = 5.55;
  stun(battle, e, 1, 'Второй');
  assert.ok(isNear(e.stun, 6.55));
  assert.deepEqual(battle.log.map(r => r.n), ['Первый', 'Второй']);
});

test('в боях с арены контроль не повторяется раньше, чем через 4 с после конца прошлого', () => {
  for (const [x, y] of [[['w', '2', 4], ['m', '0', 1]], [['m', '0', 0], ['w', 'b', 4]], [['w', '1', 4], ['a', '2', 0]]])
    for (let seed = 1; seed <= 12; seed++) {
      const battle = startBattle(arenaFighter(...x), arenaFighter(...y), seed);
      playOut(battle);
      for (const i of [0, 1]) {
        const list = battle.log.filter(r => r.k === 'ctl' && r.i === i);
        list.forEach((r, n) => {
          if (n) assert.ok(r.t >= list[n - 1].t + list[n - 1].v + 4 - 1e-9, `${x} - ${y}, seed ${seed}, ${r.t}`);
        });
      }
    }
});

test('длительность контроля удлиняет его, стойкость к контролю сокращает до предела 75%', () => {
  const length = (ctd, stn) => {
    const battle = face('w', 'a', { ctd }, { stn });
    stun(battle, battle.fighters[1], 2, 'Проверка');
    assert.equal(battle.fighters[1].st.ctl, battle.fighters[1].stun);
    return battle.fighters[1].stun;
  };
  assert.ok(isNear(length(0, 0), 2));
  assert.ok(isNear(length(50, 0), 3));
  assert.ok(isNear(length(0, 40), 1.2));
  assert.ok(isNear(length(50, 900), 3 * (1 - CAPS.stn / 100)));
  assert.equal(buffTime({ d: plainFighter('w', { v: { bfd: 25 } }) }, 4), 5);
});

test('неуязвимого нельзя оглушить', () => {
  const battle = face('w', 'a');
  battle.fighters[1].imm = 2;
  stun(battle, battle.fighters[1], 1, 'Проверка');
  assert.equal(battle.fighters[1].stun, 0);
});

test('скорость бега: 6 м/с на долю скорости, замедление и корни', () => {
  const run = (prepare, v = {}) => {
    const battle = face('a', 'w', {}, v);
    const e = battle.fighters[1];
    prepare(battle, e);
    const from = e.x;
    for (let i = 0; i < 20; i++) move(battle, e, 1);
    return e.x - from;
  };
  const none = () => {};
  assert.ok(isNear(run(none), GAME.RUN));
  assert.ok(isNear(run(none, { ms: 150 }), GAME.RUN * 1.5));
  assert.ok(isNear(run((b, e) => slow(b, e, 0.5, 3)), GAME.RUN * 0.5));
  assert.ok(isNear(run((b, e) => slow(b, e, 0.5, 3), { ms: 100, stn: 40 }), GAME.RUN * 0.7), 'стойкость к замедлению');
  assert.equal(run((b, e) => (e.root = 1)), 0);
  assert.ok(isNear(run((b, e) => (slow(b, e, 0.5, 3), (b.time = 3.1))), GAME.RUN), 'замедление кончилось');
});

test('слабое замедление не заменяет сильное, пока то действует', () => {
  const battle = face('a', 'w');
  const e = battle.fighters[1];
  slow(battle, e, 0.5, 3);
  slow(battle, e, 0.1, 2);
  assert.equal(e.slow, 0.5);
  battle.time = 4;
  slow(battle, e, 0.1, 2);
  assert.equal(e.slow, 0.1);
});
