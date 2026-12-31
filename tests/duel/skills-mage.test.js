/**
 * Умения мага, цена заклинаний и проверка, что все умения встречаются в боях с арены.
 */
import { actAlone, arenaFighter, isNear, placeAt, plainFighter, playOut, records, startBattle } from './battle.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CAPS } from '../../src/character/data/caps.js';
import { GAME } from '../../src/character/data/game.js';
import { attackRate, manaCost, startCooldown } from '../../src/duel/engine/resources.js';
import { SKILLS, STAFF_SPELLS } from '../../src/duel/engine/skills.js';

const HALF = 1000 * (GAME.PVP / 100);

const mage = (meters, set = {}) => placeAt(startBattle(plainFighter('m', set), plainFighter('w')), meters);

const near = (a, b, label) => assert.ok(isNear(a, b), `${label}: ${a}, а нужно ${b}`);

test('маг: метеорит читается, бьет сильно, скорость заклинаний ускоряет чтение', () => {
  const [name, cooldown, power, price, cast] = SKILLS.m.big;
  for (const cs of [100, 200]) {
    const battle = mage(15, { v: { cs } });
    battle.fighters[1].cd.dash = 999;
    const f = battle.fighters[0];
    let start = 0;
    actAlone(battle, 3, () => (start ||= f.cast ? battle.time : 0) && records(battle, 'dmg', name).length > 0);
    const [r] = records(battle, 'dmg', name);
    near(r.v, HALF * power, 'урон');
    assert.equal(r.x, 'big');
    assert.ok(Math.abs(r.t - start - (cast * 100) / cs) < 0.051, `чтение ${r.t - start} с`);
    near(f.cd.big, start + cooldown, 'перезарядка');
    assert.ok(f.d.mpM - f.mp >= price * f.d.unit - 1e-6, 'цена');
  }
});

test('маг: заклинание каждого посоха со своим именем, уроном и ценой', () => {
  const { hit } = SKILLS.m;
  for (let wp = 0; wp < 5; wp++) {
    const battle = mage(hit[1] - 1, { wp });
    const f = battle.fighters[0];
    f.cd.big = 999;
    actAlone(battle, 10);
    const list = records(battle, 'dmg', STAFF_SPELLS[wp]);
    assert.ok(list.length >= 8, `${STAFF_SPELLS[wp]}: ${list.length}`);
    assert.equal(list.length, records(battle, 'dmg').length, 'других заклинаний нет');
    if (wp !== 2) list.forEach(r => near(r.v, HALF * hit[2], STAFF_SPELLS[wp]));
    const casts = f.balls + (f.cast ? 1 : 0);
    near(f.d.mpM - f.mp, hit[3] * 0.7 * f.d.unit * casts, 'цена');
  }
});

test('маг: ледяная волна вблизи бьет и замораживает', () => {
  const [name, cooldown, power, price, freeze] = SKILLS.m.nova;
  const battle = mage(3);
  const [f, e] = battle.fighters;
  actAlone(battle, 0.05);
  near(records(battle, 'dmg', name)[0].v, HALF * power, 'урон');
  near(e.stun, 0.05 + freeze, 'заморозка');
  near(e.ice, e.stun, 'лед');
  near(f.cd.nova, 0.05 + cooldown, 'перезарядка');
  near(f.d.mpM - f.mp, price * f.d.unit, 'цена');
  const far = mage(7);
  actAlone(far, 5);
  assert.equal(records(far, 'dmg', name).length, 0, 'дальше 6 м волны нет');
});

test('маг: телепорт уносит от врага, у края поля - через него', () => {
  const [name, cooldown, meters, price] = SKILLS.m.blink;
  const jump = x => {
    const battle = mage(3);
    const [f, e] = battle.fighters;
    f.cd.nova = 99;
    f.x = x;
    e.x = x + 3;
    actAlone(battle, 0.05);
    assert.equal(records(battle, 'jump', name).length, 1);
    near(f.cd.blink, 0.05 + cooldown, 'перезарядка');
    near(f.d.mpM - f.mp, price * f.d.unit, 'цена');
    return f.x;
  };
  near(jump(10), 10 - meters, 'от врага');
  near(jump(-8), -8 + meters + 3, 'через врага');
});

test('маг без маны бьет искрой', () => {
  const battle = mage(3, { mp: 0 });
  actAlone(battle, 5);
  const list = records(battle, 'dmg');
  assert.ok(list.length >= 5);
  list.forEach(r => (assert.equal(r.n, 'Искра'), near(r.v, HALF * 0.35, 'искра')));
});

test('цена умений: скидка до предела 60%, второе дыхание сокращает перезарядку до 0.5 с', () => {
  const battle = mage(10, { v: { cost: 25, ign: 60 } });
  const [f] = battle.fighters;
  near(manaCost(battle, f, 1), f.d.unit * 0.75, 'скидка 25%');
  near(manaCost(battle, { ...f, d: { ...f.d, v: { ...f.d.v, cost: 500 } } }, 1), f.d.unit * (1 - CAPS.cost / 100), 'предел');
  startCooldown(battle, f, 'big', 10);
  near(f.cd.big, 0.5, 'второе дыхание');
});

test('скорость атаки ускоряет меч и лук, скорость заклинаний - посох', () => {
  const rate = (c, v) => {
    const battle = startBattle(plainFighter(c, { v }), plainFighter('w'));
    return attackRate(battle, battle.fighters[0]);
  };
  for (const c of ['w', 'a']) assert.deepEqual([rate(c, { as: 150 }), rate(c, { cs: 150 })], [1.5, 1], c);
  assert.deepEqual([rate('m', { as: 150 }), rate('m', { cs: 150 })], [1, 1.5]);
});

test('в боях с арены каждое умение каждого класса применяется', () => {
  const seen = { w: new Set(), a: new Set(), m: new Set() };
  for (let seed = 1; seed <= 6; seed++)
    for (const [a, b] of ['wa', 'wm', 'am']) {
      const battle = startBattle(arenaFighter(a, 'n', -1), arenaFighter(b, 'n', -1), seed);
      playOut(battle);
      for (const r of battle.log) seen[battle.fighters[r.i].d.c].add(r.n);
    }
  for (const c in SKILLS)
    for (const [name] of Object.values(SKILLS[c])) assert.ok(seen[c].has(name), `${c}: ${name} ни разу не применилось`);
});
