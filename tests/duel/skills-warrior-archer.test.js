/**
 * Умения воина и лучника: сила, цена, перезарядка, дальность и побочное действие каждого.
 */
import { actAlone, isNear, placeAt, plainFighter, records, startBattle } from './battle.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GAME } from '../../src/character/data/game.js';
import { SKILLS } from '../../src/duel/engine/skills.js';

const HALF = 1000 * (GAME.PVP / 100);

/* Боец c против неподвижной цели на расстоянии meters */
const against = (c, meters, set = {}) => placeAt(startBattle(plainFighter(c, set), plainFighter('m')), meters);

const near = (a, b, label) => assert.ok(isNear(a, b), `${label}: ${a}, а нужно ${b}`);

/* Промежутки между записями журнала */
const gaps = list => list.slice(1).map((r, i) => r.t - list[i].t);

test('воин: удар только вблизи, доля урона и частота из умения', () => {
  const { hit } = SKILLS.w;
  const battle = against('w', hit[1] - 0.5, { mp: 0 });
  actAlone(battle, 10);
  const list = records(battle, 'dmg', hit[0]);
  list.forEach(r => near(r.v, HALF * hit[2], 'урон'));
  assert.ok(list.length >= 9 && list.length <= 11, `ударов за 10 с: ${list.length}`);
  assert.equal(battle.fighters[0].x, 10, 'на месте');
  const far = against('w', 30, { mp: 0 });
  actAlone(far, 1);
  near(far.fighters[0].x, 10 + GAME.RUN, 'бежит к цели');
  assert.equal(far.log.length, 0);
});

test('воин: рывок сокращает дистанцию, бьет, оглушает и уходит на перезарядку', () => {
  const [name, cooldown, range, power, price, control] = SKILLS.w.dash;
  const battle = against('w', range - 1);
  const [f, e] = battle.fighters;
  actAlone(battle, 0.05);
  near(e.x - f.x, 2, 'дистанция после рывка');
  near(records(battle, 'dmg', name)[0].v, HALF * power, 'урон');
  near(e.stun, 0.05 + control, 'оглушение');
  near(f.cd.dash, 0.05 + cooldown, 'перезарядка');
  near(f.d.mpM - f.mp, price * f.d.unit, 'цена');
  const far = against('w', range + 0.5);
  actAlone(far, 0.05);
  assert.equal(records(far, 'dash').length, 0, 'слишком далеко');
  actAlone(far, 1);
  assert.equal(records(far, 'dash').length, 1, 'добежал и сделал рывок');
});

test('воин: рывка нет без маны, в корнях и до конца перезарядки', () => {
  const tries = prepare => {
    const battle = against('w', 10);
    prepare(battle.fighters[0]);
    actAlone(battle, 0.5, () => records(battle, 'dash').length > 0);
    return records(battle, 'dash').length;
  };
  assert.equal(tries(() => {}), 1);
  assert.equal(tries(f => (f.mp = 0)), 0);
  assert.equal(tries(f => (f.root = 9)), 0);
  assert.equal(tries(f => (f.cd.dash = 9)), 0);
});

test('воин: мощный удар по силе и перезарядке, перезарядку режут до предела 50%', () => {
  const [name, cooldown, power, price] = SKILLS.w.heavy;
  for (const [cdr, part] of [[0, 1], [20, 0.8], [300, 0.5]]) {
    const battle = against('w', 2, { v: { cdr } });
    const mana = battle.fighters[0].mp;
    actAlone(battle, 25);
    const list = records(battle, 'dmg', name);
    list.forEach(r => near(r.v, HALF * power, 'урон'));
    near(mana - battle.fighters[0].mp, price * battle.fighters[0].d.unit * list.length, 'цена');
    gaps(list).forEach(s => assert.ok(s >= cooldown * part - 1e-6 && s < cooldown * part + 1.1, `cdr ${cdr}: ${s} с`));
  }
});

test('воин: глухая защита включается ниже 60% здоровья на 5 с и раз в 25 с', () => {
  const [name, cooldown, , seconds] = SKILLS.w.guard;
  const battle = against('w', 2);
  const f = battle.fighters[0];
  actAlone(battle, 1);
  assert.equal(f.g, 0, 'при полном здоровье защиты нет');
  f.hp = f.d.hpM * 0.59;
  actAlone(battle, 0.05);
  near(f.g, battle.time + seconds, 'длительность');
  actAlone(battle, 60);
  gaps(records(battle, 'buff', name)).forEach(s => assert.ok(Math.abs(s - cooldown) < 0.06, `${s} с`));
  assert.equal(records(battle, 'buff', name).length, 3);
});

test('лучник: выстрел издалека, сближается дальше 25 м, дальность растет от характеристики', () => {
  const { hit } = SKILLS.a;
  const battle = against('a', hit[1] - 1, { mp: 0 });
  actAlone(battle, 10);
  const list = records(battle, 'dmg', hit[0]);
  list.forEach(r => near(r.v, HALF * hit[2], 'урон'));
  assert.ok(list.length >= 9 && list.length <= 11, `выстрелов за 10 с: ${list.length}`);
  const step = rng => {
    const far = against('a', hit[1] + 1, { mp: 0, v: { rng } });
    actAlone(far, 0.05);
    return far.fighters[0].x - 10;
  };
  assert.ok(step(0) > 0, 'идет вперед');
  assert.equal(step(10), 0, 'с дальностью +10% стоит');
});

test('лучник: меткий выстрел читается, бьет сильно и ускоряется скоростью атаки', () => {
  const [name, cooldown, power, price, cast] = SKILLS.a.aim;
  for (const as of [100, 200]) {
    const battle = against('a', 15, { v: { as } });
    const f = battle.fighters[0];
    let start = 0;
    actAlone(battle, 1.5, () => (start ||= f.cast ? battle.time : 0) && records(battle, 'dmg', name).length > 0);
    const [shot] = records(battle, 'dmg', name);
    near(shot.v, HALF * power, 'урон');
    assert.ok(Math.abs(shot.t - start - (cast * 100) / as) < 0.051, `чтение ${shot.t - start} с`);
    near(f.d.mpM - f.mp, price * f.d.unit, 'цена');
    near(f.cd.aim, start + cooldown, 'перезарядка');
  }
});

test('лучник: прыжок назад разрывает дистанцию и замедляет, у края поля прыгает через врага', () => {
  const [name, cooldown, meters, power, seconds, price] = SKILLS.a.back;
  const battle = against('a', 4);
  const [f, e] = battle.fighters;
  actAlone(battle, 0.05);
  near(f.x, 10 - meters, 'место');
  assert.equal(records(battle, 'jump', name).length, 1);
  near(e.slow, power, 'замедление');
  near(e.slowT, 0.05 + seconds, 'время замедления');
  near(f.cd.back, 0.05 + cooldown, 'перезарядка');
  near(f.d.mpM - f.mp, price * f.d.unit, 'цена');
  const edge = against('a', 4);
  edge.fighters[0].x = -10;
  edge.fighters[1].x = -6;
  actAlone(edge, 0.05);
  near(edge.fighters[0].x, -10 + meters + 3, 'через врага');
  const rooted = against('a', 4);
  rooted.fighters[0].root = 5;
  actAlone(rooted, 1);
  assert.equal(records(rooted, 'jump').length, 0, 'в корнях не прыгает');
});

test('лучник: не читает меткий выстрел, пока воин готов сорвать его рывком', () => {
  const shots = prepare => {
    const battle = placeAt(startBattle(plainFighter('a'), plainFighter('w')), 15);
    prepare(battle.fighters[1]);
    actAlone(battle, 2);
    return records(battle, 'dmg', SKILLS.a.aim[0]).length;
  };
  assert.equal(shots(() => {}), 0, 'рывок готов');
  assert.equal(shots(e => (e.cd.dash = 9)), 1, 'рывок на перезарядке');
  assert.equal(shots(e => (e.root = 9)), 1, 'воин в корнях');
});
