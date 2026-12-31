/**
 * Правила заклинаний: стихия метеорита, промах волны, доплата Ока пустоты, что поджигает землю.
 */
import { actAlone, isNear, placeAt, plainFighter, records, startBattle } from './battle.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EFFECTS, GAME } from '../../src/character/data/game.js';
import { SKILLS } from '../../src/duel/engine/skills.js';
import { strike } from '../../src/duel/engine/strike.js';

const HALF = 1000 * (GAME.PVP / 100);
const METEOR = SKILLS.m.big[0];
const near = (a, b, label) => assert.ok(isNear(a, b), `${label}: ${a}, а нужно ${b}`);

const mage = (set, foe = {}, meters = 15) => placeAt(startBattle(plainFighter('m', set), plainFighter('w', foe)), meters);

test('метеорит огненный с любым посохом: защита от огня и Мантия пепла', () => {
  for (let wp = -1; wp < 5; wp++) {
    const battle = mage({ wp, boss: ['shoulders'] }, { v: { rfi: 20, ric: 50, rli: 50, rdk: 50, rlt: 50 } });
    strike(battle, battle.fighters[0], 1, METEOR);
    near(battle.log[0].v, HALF * 0.8 * (1 + EFFECTS.bmsh / 100), `посох ${wp}`);
  }
});

test('Пепельный жрец: землю поджигают только огненные заклинания', () => {
  for (const [wp, n, burns] of [[-1, 'Огненный шар', 1], [2, 'Огненный шар', 1], [0, 'Молния', 0], [1, 'Ледяная стрела', 0], [0, METEOR, 1]]) {
    const battle = mage({ wp, sets: { 2: 5 } });
    strike(battle, battle.fighters[0], 1, n);
    assert.equal(!!battle.fighters[1].burn, !!burns, `посох ${wp}, ${n}`);
  }
});

test('ледяная волна мимо цели не замораживает', () => {
  const battle = mage({ v: { acc: 20 } }, {}, 3);
  actAlone(battle, 0.05);
  assert.equal(records(battle, 'miss', SKILLS.m.nova[0]).length, 1);
  assert.equal(battle.fighters[1].stun, 0);
});

test('Око пустоты: оплаченная прибавка урона не пропадает, когда мана упала ниже половины', () => {
  const battle = mage({ sets: { 1: 4 } });
  const f = battle.fighters[0];
  f.cd.big = 999;
  f.mp = f.d.mpM / 2 + 1;
  actAlone(battle, 1.5);
  near(battle.log[0].v, HALF * SKILLS.m.hit[2] * (1 + EFFECTS.tm1v / 100), 'урон');
});
