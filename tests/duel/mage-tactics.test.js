/**
 * Тактика мага против воина: мана на следующую волну и метеорит, который не собьет Рывок.
 */
import { actAlone, placeAt, plainFighter, records, startBattle } from './battle.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SKILLS } from '../../src/duel/engine/skills.js';

/* Маг в 15 метрах от врага, волна на перезарядке еще wait секунд, маны mana цен умения */
const mage = (foe, wait, mana) => {
  const battle = placeAt(startBattle(plainFighter('m'), plainFighter(foe)), 15);
  const [f, e] = battle.fighters;
  e.cd.dash = 999;
  f.cd.nova = wait;
  f.mp = mana * f.d.unit;
  return battle;
};

const meteors = battle => (actAlone(battle, 2), records(battle, 'dmg', SKILLS.m.big[0]).length);

test('маг не тратит на метеорит ману следующей волны, если перед ним воин', () => {
  const { big, nova } = SKILLS.m;
  assert.equal(meteors(mage('w', 0, big[3] + nova[3] + 0.01)), 1, 'маны хватает на оба');
  assert.equal(meteors(mage('w', 0, big[3] + nova[3] - 0.01)), 0, 'на волну не останется');
  assert.equal(meteors(mage('w', 8, big[3] + nova[3] + 0.01)), 0, 'не останется на шары до волны');
  assert.equal(meteors(mage('a', 0, big[3] + 0.01)), 1, 'против лучника мана не копится');
});

test('маг не тратит на телепорт ману следующей волны', () => {
  const { blink, nova } = SKILLS.m;
  for (const [spare, jumps] of [[0.01, 1], [-0.01, 0]]) {
    const battle = placeAt(mage('w', 0.05, blink[3] + nova[3] + SKILLS.m.hit[3] * 0.7 + spare), 3);
    battle.time = -0.05;
    actAlone(battle, 0.05);
    assert.equal(records(battle, 'jump').length, jumps, `запас ${spare}`);
  }
});

test('маг не начинает метеорит, пока воин может прервать его Рывком', () => {
  const ready = mage('w', 0, 100);
  ready.fighters[1].cd.dash = 0;
  assert.equal(meteors(ready), 0, 'Рывок готов');
  const frozen = mage('w', 0, 100);
  Object.assign(frozen.fighters[1], { stun: 9, cd: { dash: 0 } });
  assert.equal(meteors(frozen), 1, 'воин заморожен');
  const safe = mage('w', 0, 100);
  safe.fighters[1].cd.dash = 0;
  safe.fighters[0].noctl = 9;
  assert.equal(meteors(safe), 1, 'у мага защита от контроля');
});
