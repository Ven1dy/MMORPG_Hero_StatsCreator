/**
 * Равенство сторон: место старта, первый ход и доля побед не зависят от того, кто первый в списке.
 */
import { arenaFighter, plainFighter, startBattle } from './battle.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GAME } from '../../src/character/data/game.js';
import { fightMany } from '../../src/duel/engine/fight.js';
import { tick } from '../../src/duel/engine/step.js';

test('стороны равны: старт на равном расстоянии от краев поля, первый ход достается поровну', () => {
  const battle = startBattle(plainFighter('w', { atk: 0 }), plainFighter('w', { atk: 0 }), 4);
  const [f, e] = battle.fighters;
  assert.equal(f.x + 12, 32 - e.x);
  assert.equal(e.x - f.x, GAME.GAP);
  /* кто ходит первым, тот первым читает свое здоровье */
  const first = [0, 0];
  let open = 0;
  for (const x of battle.fighters) {
    const hp = x.hp;
    Object.defineProperty(x, 'hp', { get: () => (open && ((first[x.i] += 1), (open = 0)), hp), set() {} });
  }
  for (let i = 0; i < 2000; i++) {
    open = 1;
    tick(battle);
  }
  assert.equal(first[0] + first[1], 2000);
  assert.ok(Math.abs(first[0] - 1000) < 90, `первым ходил первый боец: ${first[0]} из 2000`);
});

test('стороны равны: одинаковые бойцы побеждают поровну', () => {
  for (const [c, wp, n] of [['m', 2, 800], ['a', 0, 300], ['w', 3, 160]]) {
    const { p } = fightMany(arenaFighter(c, '0', wp), arenaFighter(c, '0', wp), n, {}, 11);
    /* 3.5 стандартных отклонения */
    assert.ok(Math.abs(p - 0.5) < (3.5 * 0.5) / Math.sqrt(n), `${c}: ${p}`);
  }
});

test('стороны равны: после обмена местами доли побед дают в сумме 1', () => {
  for (const [a, b, n] of [['a', 'm', 250], ['w', 'm', 200], ['w', 'a', 120]]) {
    const [x, y] = [arenaFighter(a, '1', 0), arenaFighter(b, '0', 1)];
    const sum = fightMany(x, y, n, {}, 3).p + fightMany(y, x, n, {}, 3).p;
    assert.ok(Math.abs(sum - 1) < (3.5 * Math.SQRT1_2) / Math.sqrt(n), `${a}-${b}: ${sum}`);
  }
});
