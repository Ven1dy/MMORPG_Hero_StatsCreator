/**
 * Вещи с боссов и тройки: каждая особенность срабатывает в бою и пропадает без вещи.
 */
import { actAlone, isNear, placeAt, plainFighter, records, startBattle } from './battle.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EFFECTS, GAME } from '../../src/character/data/game.js';
import { takeDamage } from '../../src/duel/engine/health.js';
import { SKILLS } from '../../src/duel/engine/skills.js';
import { stepFighter } from '../../src/duel/engine/step.js';
import { strike } from '../../src/duel/engine/strike.js';

const HALF = 1000 * (GAME.PVP / 100);

const near = (a, b, label) => assert.ok(isNear(a, b), `${label}: ${a}, а нужно ${b}`);

const wearing = (c, boss, meters = 2, more = {}, enemy = {}) =>
  placeAt(startBattle(plainFighter(c, { boss, ...more }), plainFighter(enemy.c ?? 'm', enemy)), meters);

/* Второй боец проживает seconds секунд под контролем: действуют только яд и огонь */
function suffer(battle, seconds) {
  battle.fighters[1].stun = 1e9;
  for (let i = 0; i < seconds * 20; i++) {
    battle.time += 0.05;
    stepFighter(battle, battle.fighters[1]);
  }
}

test('Корона Гидры: два рывка подряд, потом перезарядка', () => {
  for (const [boss, total] of [[['head'], 2], [[], 1]]) {
    const battle = wearing('w', boss, 15);
    const [f, e] = battle.fighters;
    actAlone(battle, 5, () => {
      if (Math.abs(e.x - f.x) < 3) e.x = f.x + 10;
    });
    assert.equal(records(battle, 'dash').length, total);
  }
});

test('Панцирь Небесного Кита: один раз спасает от смерти и дает 2 с неуязвимости', () => {
  const battle = wearing('w', ['chest']);
  const [f, e] = battle.fighters;
  takeDamage(battle, f, 1e9, e, 'Смертельный');
  assert.deepEqual([f.hp, f.imm], [1, EFFECTS.bwch]);
  battle.time = EFFECTS.bwch - 0.1;
  assert.equal(takeDamage(battle, f, 1e9, e, 'Под защитой'), 0);
  battle.time = EFFECTS.bwch + 0.1;
  takeDamage(battle, f, 1e9, e, 'Второй');
  assert.ok(f.hp < 0);
  const bare = wearing('w', []);
  takeDamage(bare, bare.fighters[0], 1e9, bare.fighters[1], 'Смертельный');
  assert.ok(bare.fighters[0].hp < 0);
});

test('Цепи берсерка: чем меньше здоровья, тем больше урон, до +30%', () => {
  for (const [left, boss, part] of [[1, ['bracers'], 0], [0.5, ['bracers'], 0.5], [0.01, ['bracers'], 0.99], [0.01, [], 0]]) {
    const battle = wearing('w', boss);
    battle.fighters[0].hp *= left;
    strike(battle, battle.fighters[0], 1, 'Проверка');
    near(battle.log[0].v, HALF * (1 + (EFFECTS.bwbr / 100) * part), `здоровья ${left}`);
  }
});

test('Хватка Гидры: каждый пятый удар двойной', () => {
  for (const [boss, extra] of [[['hands'], 2], [[], 0]]) {
    const battle = wearing('w', boss, 2, { mp: 0 });
    actAlone(battle, 30, () => battle.fighters[0].atkT > battle.time + 0.9 && battle.time > 9.6);
    const list = records(battle, 'dmg', SKILLS.w.hit[0]);
    const times = new Set(list.map(r => r.t));
    assert.equal(times.size, 10);
    assert.equal(list.length - times.size, extra);
  }
});

test('Поножи землетряса: рывок оглушает на 1 с дольше', () => {
  for (const [boss, more] of [[['legs'], EFFECTS.bwle], [[], 0]]) {
    const battle = wearing('w', boss, 10);
    actAlone(battle, 0.05);
    near(battle.fighters[1].stun, 0.05 + SKILLS.w.dash[5] + more, 'оглушение');
  }
});

test('Поступь Гидры: на бегу здоровье идет в 10 раз быстрее', () => {
  for (const [boss, on] of [[['feet'], 1], [[], 0]]) {
    const battle = wearing('w', boss, 30, { hpr: 1, mp: 0 });
    const [f, e] = battle.fighters;
    f.hp = 1000;
    actAlone(battle, 5.1, () => void (e.x = f.x + 15));
    near(f.hp, 1000 + on * 5 * ((f.d.hpM * 0.01) / 10) * EFFECTS.bwfe, 'за 5 с бега');
  }
});

test('Ярость Гидры, 3 вещи: мощный удар возвращает 12% полученного урона', () => {
  const pair = wearing('w', [], 2, { trio: 2 });
  takeDamage(pair, pair.fighters[0], 5000, pair.fighters[1], 'Проверка');
  actAlone(pair, 1);
  assert.equal(records(pair, 'dmg', 'Ярость Гидры').length, 0, 'с двумя вещами не работает');
  const battle = wearing('w', [], 2, { trio: 3 });
  const [f, e] = battle.fighters;
  takeDamage(battle, f, 5000, e, 'Проверка');
  actAlone(battle, 1);
  near(records(battle, 'dmg', 'Ярость Гидры')[0].v, (5000 * EFFECTS.tw) / 100, 'возврат');
  actAlone(battle, 10);
  assert.equal(records(battle, 'dmg', 'Ярость Гидры').length, 1, 'накопленное тратится один раз');
});

test('Кожа Гидры: после уклонения невидим 1.5 с, лучник и маг не стреляют', () => {
  const battle = wearing('a', [], 15, { v: { acc: 0 } }, { c: 'a', boss: ['chest'] });
  battle.random = () => 0.9;
  strike(battle, battle.fighters[0], 1, 'Мимо');
  near(battle.fighters[1].inv, EFFECTS.bach, 'невидимость');
  battle.log.length = 0;
  actAlone(battle, EFFECTS.bach - 0.05);
  assert.equal(battle.log.length, 0);
  actAlone(battle, 2);
  assert.ok(battle.log.length > 0, 'после невидимости стреляет');
});

test('Тройная тетива: меткий выстрел - 3 стрелы по 45%', () => {
  const battle = wearing('a', ['bracers'], 15);
  actAlone(battle, 1.5, () => records(battle, 'dmg', 'Меткий выстрел').length > 0);
  const list = records(battle, 'dmg', 'Меткий выстрел');
  assert.equal(list.length, 3);
  list.forEach(r => near(r.v, (HALF * SKILLS.a.aim[2] * EFFECTS.babr) / 100, 'стрела'));
});

test('Когти Дракона: крит поджигает на 20% урона за 4 с, защита от огня режет', () => {
  for (const [boss, cr, rfi, part] of [[['hands'], 100, 0, 1], [['hands'], 100, 50, 0.5], [['hands'], 0, 0, 0], [[], 100, 0, 0]]) {
    const battle = wearing('a', boss, 2, { v: { cr } }, { v: { rfi } });
    strike(battle, battle.fighters[0], 1, 'Проверка');
    const hp = battle.fighters[1].hp;
    suffer(battle, 5.1);
    const want = 1000 * (EFFECTS.baha / 100) * part;
    assert.ok(Math.abs(hp - battle.fighters[1].hp - want) <= want * 0.02, `крит ${cr}, защита ${rfi}`);
  }
});

test('Штаны миража: прыжок назад отвлекает врага на 1.5 с', () => {
  for (const [boss, seconds] of [[['legs'], EFFECTS.bale + 0.05], [[], 0]]) {
    const battle = wearing('a', boss, 4);
    actAlone(battle, 0.05);
    near(battle.fighters[1].stun, seconds, 'обманка');
  }
});

test('Наследие Дракона, 3 вещи: каждый седьмой выстрел - дракон на 220%, не промахивается', () => {
  /* бросок 0.5 при меткости 40: простые выстрелы мимо */
  const battle = wearing('a', [], 15, { trio: 3, mp: 0, v: { acc: 40 } });
  actAlone(battle, 16, () => battle.fighters[0].n === 14);
  const list = records(battle, 'dmg', 'Огненный дракон');
  assert.equal(list.length, 2);
  assert.equal(records(battle, 'miss').length, 14);
  list.forEach(r => near(r.v, (HALF * EFFECTS.tav) / 100, 'дракон'));
});
