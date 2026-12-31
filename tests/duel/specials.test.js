/**
 * Особые свойства вещей, часть 1: заряды и сила удара, крит, промах, счет умений.
 */
import { actAlone, isNear, placeAt, plainFighter, records, startBattle } from './battle.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GAME } from '../../src/character/data/game.js';
import { SPECIAL_BY_ID } from '../../src/character/data/specials.js';
import { attackRate, startCooldown } from '../../src/duel/engine/resources.js';
import { SKILLS } from '../../src/duel/engine/skills.js';
import { strike } from '../../src/duel/engine/strike.js';

const HALF = 1000 * (GAME.PVP / 100);
const HIT = SKILLS.w.hit[0];
const x = id => SPECIAL_BY_ID[id].x;

const near = (a, b, label) => assert.ok(isNear(a, b), `${label}: ${a}, а нужно ${b}`);

/* Бой двух чистых бойцов рядом: свойства первого и второго, их доп. характеристики */
const pair = (sx = {}, sy = {}, { a = 'w', b = 'w', va, vb, meters = 2, ...more } = {}) =>
  placeAt(startBattle(plainFighter(a, { sx, v: va, ...more }), plainFighter(b, { sx: sy, v: vb })), meters);

/* Урон одного удара бойца i в долях обычного; промах и парирование - 0 */
function hit(battle, i = 0, n = 'Проверка', o) {
  const from = battle.log.length;
  strike(battle, battle.fighters[i], 1, n, o);
  return battle.log.slice(from).reduce((s, r) => s + (r.k === 'dmg' && r.i === i ? r.v : 0), 0) / HALF;
}

test('Ответный удар: блок усиливает один следующий удар, промах заряд не тратит', () => {
  for (const [sx, power] of [[{ riposte: 40 }, 1.4], [{}, 1]]) {
    const battle = pair(sx, {}, { va: { blk: 100 } });
    const [f] = battle.fighters;
    near(hit(battle), 1, 'до блока');
    hit(battle, 1);
    assert.equal(battle.fighters[1].st.blk, 1);
    f.d.v.acc = 0;
    assert.equal(hit(battle), 0, 'промах');
    f.d.v.acc = 100;
    near(hit(battle), power, 'после блока');
    near(hit(battle), 1, 'заряд потрачен');
  }
});

test('Гасящее эхо: после крита следующий удар врага слабее, один раз', () => {
  for (const [sy, power] of [[{ echo: 35 }, 0.65], [{}, 1]]) {
    const battle = pair({}, sy, { va: { cr: 100 } });
    near(hit(battle), 2, 'крит');
    battle.fighters[0].d.v.cr = 0;
    near(hit(battle), power, 'следующий');
    near(hit(battle), 1, 'заряд потрачен');
  }
});

test('Разгон: умение усиливает один следующий обычный удар, но не умение', () => {
  for (const [sx, power] of [[{ followUp: 40 }, 1.4], [{}, 1]]) {
    const battle = pair(sx);
    near(hit(battle, 0, HIT), 1, 'без умения');
    startCooldown(battle, battle.fighters[0], 'guard', 10);
    battle.time = 1;
    near(hit(battle, 0, SKILLS.w.heavy[0]), 1, 'умение не усилено');
    near(hit(battle, 0, HIT), power, 'обычный удар');
    battle.time = 2;
    near(hit(battle, 0, HIT), 1, 'заряд потрачен');
  }
});

test('Разгон: двойной шар усилен весь, заклинание посоха само заряд не дает', () => {
  const battle = pair({ followUp: 40 }, {}, { a: 'm', wp: 2, meters: 20 });
  battle.fighters[1].cd.dash = 99;
  actAlone(battle, 9);
  const balls = records(battle, 'dmg', 'Огненный шар').map(r => r.v);
  assert.ok(balls.length >= 6, `шаров ${balls.length}`);
  near(balls[1], balls[0], 'два шара одной атаки');
  near(balls[2], balls[3], 'следующая атака');
  near(balls[0], balls[2] * 1.4, 'первая атака после метеорита');
  near(balls[4], balls[2], 'дальше без прибавки');
});

test('Резонанс: каждое второе умение с уроном сильнее, целиком', () => {
  const { n } = x('resonance');
  for (const [sx, power] of [[{ resonance: 50 }, 1.5], [{}, 1]]) {
    const battle = pair(sx);
    for (let i = 1; i <= n * 2; i++) {
      battle.time = i;
      hit(battle, 0, HIT);
      const want = i % n ? 1 : power;
      for (const part of [1, 2])
        near(hit(battle, 0, SKILLS.w[i % 2 ? 'dash' : 'heavy'][0]), want, `умение ${i}, удар ${part}`);
    }
  }
});

test('Верный удар: после v попаданий без крита следующее критическое, свой крит начинает счет заново', () => {
  const battle = pair({ sureHit: 5 });
  const list = Array.from({ length: 12 }, () => Math.round(hit(battle)));
  assert.deepEqual(list, [1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2]);
  const [f] = battle.fighters;
  for (let i = 0; i < 4; i++) hit(battle);
  f.d.v.cr = 100;
  near(hit(battle), 2, 'обычный крит');
  f.d.v.cr = 0;
  near(hit(battle), 1, 'счет заново');
  const plain = pair();
  for (let i = 0; i < 12; i++) near(hit(plain), 1, 'без свойства');
});

test('Плащ тумана: первый удар слабее, затем раз в cd с, промах заряд не тратит', () => {
  const { cd } = x('mist');
  const battle = pair({}, { mist: 70 });
  const [f] = battle.fighters;
  f.d.v.acc = 0;
  assert.equal(hit(battle), 0, 'промах');
  f.d.v.acc = 100;
  near(hit(battle), 0.3, 'первое попадание');
  near(hit(battle), 1, 'второе');
  battle.time = cd - 0.1;
  near(hit(battle), 1, 'еще рано');
  battle.time = cd;
  near(hit(battle), 0.3, 'снова готов');
  near(hit(pair()), 1, 'без свойства');
});

test('Холодный расчет: сильнее по оглушенным и замедленным', () => {
  for (const [sx, power] of [[{ coldMath: 20 }, 1.2], [{}, 1]]) {
    const battle = pair(sx);
    const e = battle.fighters[1];
    near(hit(battle), 1, 'свободен');
    e.stun = 1;
    near(hit(battle), power, 'оглушен');
    Object.assign(e, { stun: 0, slowT: 1, slow: 0.3 });
    near(hit(battle), power, 'замедлен');
    battle.time = 2;
    near(hit(battle), 1, 'контроль кончился');
  }
});

test('Первая кровь: сильнее, пока у врага здоровья больше порога', () => {
  const part = x('firstBlood').hp / 100;
  for (const [sx, power] of [[{ firstBlood: 16 }, 1.16], [{}, 1]]) {
    const battle = pair(sx);
    const e = battle.fighters[1];
    e.hp = e.d.hpM * part + 1;
    near(hit(battle), power, 'выше порога');
    e.hp = e.d.hpM * part;
    near(hit(battle), 1, 'на пороге');
  }
});

test('Нарастающая ярость: растет каждые t секунд до n раз', () => {
  const { t, n } = x('fury');
  const battle = pair({ fury: 2 });
  for (let i = 0; i <= n + 2; i++) {
    battle.time = i * t;
    near(hit(battle), 1 + (Math.min(i, n) * 2) / 100, `шаг ${i}`);
  }
  const plain = pair();
  plain.time = t * n;
  near(hit(plain), 1, 'без свойства');
});
