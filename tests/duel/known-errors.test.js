/**
 * Известные ошибки движка. Пока ошибка есть, тест помечен todo и не мешает проверке; исправил - убери пометку.
 */
import { arenaFighter, placeAt, plainFighter, playOut, startBattle } from './battle.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EFFECTS, GAME } from '../../src/character/data/game.js';
import { strike } from '../../src/duel/engine/strike.js';

test('яд и огонь в журнале - урон с пометкой dot', () => {
  const battle = startBattle(arenaFighter('a', '0', 0), arenaFighter('w'), 1);
  playOut(battle);
  const poison = battle.log.filter(r => r.n === 'Яд');
  assert.ok(poison.length > 0);
  assert.ok(poison.every(r => r.k === 'dmg' && r.x === 'dot'), `вид записи: ${poison[0].k}, пометка: ${poison[0].x}`);
});

test('убитый отражением не оживает от лечения за крит', { todo: 'on-hit.js лечит бойца, у которого здоровье уже кончилось' }, () => {
  const battle = startBattle(arenaFighter('w', '1', 1), arenaFighter('m', '2', 2), 1431);
  const f = battle.fighters[0];
  let hp = f.hp;
  let died = 0;
  Object.defineProperty(f, 'hp', { get: () => hp, set: v => ((died ||= v <= 0), (hp = v)) });
  playOut(battle);
  assert.ok(died, 'в этом бою воин умирает от отражения');
  assert.ok(f.hp <= 0, `после смерти здоровье ${f.hp}`);
});

test('убитый отражением не бьет второй раз', { todo: 'strike.js не проверяет здоровье нападающего перед двойным ударом' }, () => {
  const battle = placeAt(startBattle(plainFighter('w', { v: { dbl: 100 }, hp: 10 }), plainFighter('a', { v: { thr: 50 } })), 2);
  strike(battle, battle.fighters[0], 1, 'Проверка');
  assert.ok(battle.fighters[0].hp <= 0);
  assert.equal(battle.log.filter(r => r.i === 0).length, 1);
});

test('Мантия пепла ослабляет и ледяную стрелу', { todo: 'strike.js смотрит только на ледяную волну, посох "Сердце зимы" не ослаблен' }, () => {
  const battle = placeAt(startBattle(plainFighter('m', { wp: 1, boss: ['shoulders'] }), plainFighter('w')), 15);
  strike(battle, battle.fighters[0], 1, 'Ледяная стрела');
  const want = 1000 * (GAME.PVP / 100) * (1 - EFFECTS.bmsi / 100);
  assert.ok(Math.abs(battle.log[0].v - want) < 1e-6, `урон ${battle.log[0].v}, а нужно ${want}`);
});
