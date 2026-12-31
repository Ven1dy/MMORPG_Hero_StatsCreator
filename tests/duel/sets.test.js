/**
 * Особенности сетов в бою: срабатывают на своем пороге вещей и не срабатывают без одной вещи.
 */
import { actAlone, isNear, placeAt, plainFighter, records, startBattle } from './battle.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EFFECTS, GAME } from '../../src/character/data/game.js';
import { attackRate, manaCost } from '../../src/duel/engine/resources.js';
import { SKILLS } from '../../src/duel/engine/skills.js';
import { stepFighter } from '../../src/duel/engine/step.js';
import { strike } from '../../src/duel/engine/strike.js';

const HALF = 1000 * (GAME.PVP / 100);

const near = (a, b, label) => assert.ok(isNear(a, b), `${label}: ${a}, а нужно ${b}`);

/* Боец с n вещами сета против неподвижной цели */
const wearing = (c, set, n, meters = 2, more = {}) =>
  placeAt(startBattle(plainFighter(c, { sets: { [set]: n }, ...more }), plainFighter('w')), meters);

test('Багровый палач, 4 вещи: каждый крит ускоряет атаку, до предела и на время', () => {
  const battle = wearing('w', 1, 4, 2, { v: { cr: 100 } });
  const f = battle.fighters[0];
  for (let i = 0; i <= EFFECTS.s1n + 2; i++) {
    near(attackRate(battle, f), 1 + (Math.min(i, EFFECTS.s1n) * EFFECTS.s1v) / 100, `критов ${i}`);
    strike(battle, f, 1, 'Проверка');
  }
  battle.time += EFFECTS.s1t + 0.05;
  near(attackRate(battle, f), 1, 'ускорение кончилось');
  strike(battle, f, 1, 'Проверка');
  near(attackRate(battle, f), 1 + EFFECTS.s1v / 100, 'счет с начала');
  const less = wearing('w', 1, 3, 2, { v: { cr: 100 } });
  strike(less, less.fighters[0], 1, 'Проверка');
  assert.equal(attackRate(less, less.fighters[0]), 1, 'с тремя вещами не работает');
});

test('Страж бури, 5 вещей: перезарядка рывка вдвое короче', () => {
  for (const [n, part] of [[5, 1 - EFFECTS.s2v / 100], [4, 1]]) {
    const battle = wearing('w', 2, n, 10);
    actAlone(battle, 0.05);
    near(battle.fighters[0].cd.dash, 0.05 + SKILLS.w.dash[1] * part, `вещей ${n}`);
  }
});

test('Хранитель чащи, 6 вещей: роща держит и отравляет, раз в срок', () => {
  const battle = wearing('a', 0, 6, 15);
  const e = battle.fighters[1];
  actAlone(battle, EFFECTS.ta0e * 2 + 1, () => {
    if (records(battle, 'ctl').length === 1 && !e.seen) {
      e.seen = 1;
      near(e.root, battle.time + EFFECTS.ta0t, 'корни');
      near(e.pois.at(-1).d, 10 * EFFECTS.ta0p, 'яд в секунду');
    }
  });
  const list = records(battle, 'ctl', 'Живая чаща');
  assert.equal(list.length, 2);
  assert.ok(Math.abs(list[1].t - list[0].t - EFFECTS.ta0e) < 0.051);
  const hp = e.hp;
  e.stun = 1e9;
  for (let i = 0; i < 40; i++) {
    battle.time += 0.05;
    stepFighter(battle, e);
  }
  assert.ok(e.hp < hp, 'яд снимает здоровье');
  const less = wearing('a', 0, 5, 15);
  actAlone(less, 25);
  assert.equal(records(less, 'ctl').length, 0, 'с пятью вещами не работает');
});

test('Лунная тень, 4 вещи: сильнее только первый выстрел', () => {
  for (const [n, first] of [[4, EFFECTS.ta1v], [3, 1]]) {
    const battle = wearing('a', 1, n);
    for (let i = 0; i < 3; i++) strike(battle, battle.fighters[0], 1, 'Проверка');
    battle.log.forEach((r, i) => near(r.v, HALF * (i ? 1 : first), `вещей ${n}, выстрел ${i + 1}`));
  }
});

test('Зимний ястреб, 5 вещей: выстрел по счету отталкивает, стреляет на бегу', () => {
  for (const [n, push] of [[5, EFFECTS.ta2m], [4, 0]]) {
    const battle = wearing('a', 2, n, 15, { mp: 0 });
    const [f, e] = battle.fighters;
    const places = new Set([e.x]);
    actAlone(battle, 30, () => (places.add(e.x), f.n === EFFECTS.ta2n));
    assert.equal(f.n, EFFECTS.ta2n);
    assert.deepEqual([...places], push ? [25, 25 + push] : [25], `вещей ${n}`);
    assert.equal(f.x < 10, !!push, 'отходит во время стрельбы');
  }
  const rooted = wearing('a', 2, 5, 15, { mp: 0 });
  rooted.fighters[1].root = 99;
  actAlone(rooted, 30, () => rooted.fighters[0].n === EFFECTS.ta2n);
  assert.equal(rooted.fighters[0].n, EFFECTS.ta2n);
  assert.equal(rooted.fighters[1].x, 25, 'цель в корнях не сдвигается');
});

test('Ледяной трон, 6 вещей: ледяная волна бьет дважды, второй удар слабее', () => {
  for (const [n, hits] of [[6, 2], [5, 1]]) {
    const battle = wearing('m', 0, n, 3);
    actAlone(battle, 0.05);
    const list = records(battle, 'dmg', 'Ледяная волна');
    assert.equal(list.length, hits, `вещей ${n}`);
    list.forEach((r, i) => near(r.v, HALF * SKILLS.m.nova[2] * (i ? EFFECTS.tm0v / 100 : 1), `урон ${i + 1}`));
    assert.equal(records(battle, 'ctl').length, 1, 'заморозка одна');
  }
});

test('Око пустоты, 4 вещи: при мане выше половины урон и цена выше', () => {
  for (const [n, on] of [[4, 1], [3, 0]])
    for (const [mana, half] of [[60000, 1], [40000, 0]]) {
      const battle = wearing('m', 1, n);
      const f = battle.fighters[0];
      f.mp = mana;
      strike(battle, f, 1, 'Проверка');
      near(battle.log[0].v, HALF * (on && half ? 1 + EFFECTS.tm1v / 100 : 1), `вещей ${n}, мана ${mana}`);
      near(manaCost(battle, f, 1), f.d.unit * (on && half ? EFFECTS.tm1c : 1), 'цена');
    }
});

test('Пепельный жрец, 5 вещей: заклинание поджигает землю, волна не поджигает', () => {
  for (const [n, x, burns] of [[5, {}, 1], [4, {}, 0], [5, { ice: 1 }, 0]]) {
    const battle = wearing('m', 2, n);
    const e = battle.fighters[1];
    e.stun = 1e9;
    strike(battle, battle.fighters[0], 1, 'Проверка', x);
    const hp = e.hp;
    for (let i = 0; i < 80; i++) {
      battle.time += 0.05;
      stepFighter(battle, e);
    }
    const want = 1000 * (EFFECTS.tm2v / 100) * 3 * burns;
    assert.ok(Math.abs(hp - e.hp - want) <= want * 0.02, `вещей ${n}: ${hp - e.hp}, а нужно ${want}`);
    assert.equal(!!e.burn, !!burns);
  }
});
