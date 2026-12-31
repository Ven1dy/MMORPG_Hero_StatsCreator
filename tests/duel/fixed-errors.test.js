/**
 * Исправленные ошибки движка: тесты следят, чтобы они не вернулись.
 */
import { arenaFighter, placeAt, plainFighter, playOut, startBattle } from './battle.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EFFECTS, GAME } from '../../src/character/data/game.js';
import { stepFighter } from '../../src/duel/engine/step.js';
import { strike } from '../../src/duel/engine/strike.js';

test('яд и огонь в журнале - урон с пометкой dot', () => {
  const battle = startBattle(arenaFighter('a', '0', 0), arenaFighter('w'), 1);
  playOut(battle);
  const poison = battle.log.filter(r => r.n === 'Яд');
  assert.ok(poison.length > 0);
  assert.ok(poison.every(r => r.k === 'dmg' && r.x === 'dot'), `вид записи: ${poison[0].k}, пометка: ${poison[0].x}`);
});

test('убитый отражением не оживает от лечения за крит', () => {
  const crit = 1000 * (GAME.PVP / 100) * 2,
    hp = crit / 2 - 1;
  const battle = placeAt(startBattle(plainFighter('w', { wp: 1, v: { cr: 100 }, hp }), plainFighter('a', { v: { thr: 50 } })), 2);
  const f = battle.fighters[0];
  assert.ok((crit * EFFECTS.w1v) / 100 > 1, 'лечения хватило бы, чтобы ожить');
  strike(battle, f, 1, 'Проверка');
  assert.ok(f.hp <= 0, `после смерти здоровье ${f.hp}`);
});

test('убитый отражением не бьет второй раз', () => {
  const battle = placeAt(startBattle(plainFighter('w', { v: { dbl: 100 }, hp: 10 }), plainFighter('a', { v: { thr: 50 } })), 2);
  strike(battle, battle.fighters[0], 1, 'Проверка');
  assert.ok(battle.fighters[0].hp <= 0);
  assert.equal(battle.log.filter(r => r.i === 0).length, 1);
});

test('убитый отражением во время чтения ничего больше не делает', () => {
  const battle = placeAt(startBattle(plainFighter('m', { hp: 10 }), plainFighter('w', { v: { thr: 50 } })), 4);
  const f = battle.fighters[0];
  f.cast = { t: 0, n: 'Проверка', f: () => strike(battle, f, 1, 'Проверка') };
  stepFighter(battle, f);
  assert.ok(f.hp <= 0);
  assert.equal(battle.log.filter(r => r.i === 0).length, 1);
});

test('Мантия пепла ослабляет и ледяную стрелу', () => {
  const battle = placeAt(startBattle(plainFighter('m', { wp: 1, boss: ['shoulders'] }), plainFighter('w')), 15);
  strike(battle, battle.fighters[0], 1, 'Ледяная стрела');
  const want = 1000 * (GAME.PVP / 100) * (1 - EFFECTS.bmsi / 100);
  assert.ok(Math.abs(battle.log[0].v - want) < 1e-6, `урон ${battle.log[0].v}, а нужно ${want}`);
});
