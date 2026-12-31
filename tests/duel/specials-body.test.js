/**
 * Особые свойства вещей, часть 2: щиты, лечение, мана, скорость атаки.
 */
import { actAlone, isNear, placeAt, plainFighter, records, startBattle } from './battle.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EFFECTS } from '../../src/character/data/game.js';
import { SPECIAL_BY_ID } from '../../src/character/data/specials.js';
import { heal, takeDamage } from '../../src/duel/engine/health.js';
import { attackRate, castTime } from '../../src/duel/engine/resources.js';
import { strike } from '../../src/duel/engine/strike.js';

const x = id => SPECIAL_BY_ID[id].x;
const near = (a, b, label) => assert.ok(isNear(a, b), `${label}: ${a}, а нужно ${b}`);

/* Первый боец со свойствами sx против чистого воина */
const wearing = (sx, { c = 'w', meters = 2, ...more } = {}) =>
  placeAt(startBattle(plainFighter(c, { sx, ...more }), plainFighter('w')), meters);

/* Шаги первого бойца под оглушением: действуют только свойства */
function wait(battle, seconds) {
  battle.fighters[0].stun = 1e9;
  actAlone(battle, seconds);
}

const hurt = (battle, v, n = 'Проверка') => takeDamage(battle, battle.fighters[0], v, battle.fighters[1], n);

test('Живой щит: блок лечит, не чаще раза в t секунд', () => {
  for (const [sx, gain] of [[{ blockHeal: 1.6 }, 1600], [{}, 0]]) {
    const battle = wearing(sx, { v: { blk: 100 } });
    const [f, e] = battle.fighters;
    f.hp = 50000;
    for (const [time, times] of [[0, 1], [x('blockHeal').t - 0.05, 1], [x('blockHeal').t, 2]]) {
      battle.time = time;
      strike(battle, e, 1, 'Проверка');
      near(f.st.heal, gain * times, `${time} с`);
    }
  }
});

test('Последний рубеж: щит ниже порога, перезарядка, больший щит не растет', () => {
  const { hp, cd } = x('lastStand');
  const battle = wearing({ lastStand: 16 }, { v: { shp: 50 } });
  const [f] = battle.fighters;
  hurt(battle, 1000 * (100 - hp));
  assert.equal(f.sh, 0, 'на пороге');
  hurt(battle, 1);
  near(f.sh, 24000, 'щит с силой щитов');
  f.sh = 0;
  wait(battle, cd - 1);
  assert.equal(f.sh, 0, 'перезарядка');
  f.sh = 30000;
  wait(battle, 1.1);
  assert.equal(f.sh, 30000, 'больший щит остается');
  assert.equal(records(battle, 'buff', SPECIAL_BY_ID.lastStand.n).length, 2);
  const plain = wearing({});
  hurt(plain, 90000);
  assert.equal(plain.fighters[0].sh, 0);
});

test('Походная фляга: возвращает v% за t секунд, раз в cd секунд', () => {
  const { t, cd } = x('flask');
  for (const [sx, gain] of [[{ flask: 15 }, 15000], [{}, 0]]) {
    const battle = wearing(sx);
    const [f] = battle.fighters;
    f.hp = 10000;
    wait(battle, t / 2 + 0.1);
    near(f.hp, 10000 + gain / 2, 'половина');
    wait(battle, t);
    near(f.hp, 10000 + gain, 'все');
    wait(battle, cd - t * 2);
    near(f.hp, 10000 + gain, 'перезарядка');
    wait(battle, t * 2 + 1);
    near(f.hp, 10000 + gain * 2, 'второй раз');
  }
});

test('Запасной эликсир: возвращает ману ниже порога, раз в cd секунд', () => {
  const { mp, cd } = x('manaFlask');
  for (const [sx, gain] of [[{ manaFlask: 20 }, 20000], [{}, 0]]) {
    const battle = wearing(sx);
    const [f] = battle.fighters;
    f.mp = mp * 1000;
    wait(battle, 0.05);
    near(f.mp, mp * 1000, 'на пороге');
    f.mp = 5000;
    wait(battle, 0.05);
    near(f.mp, 5000 + gain, 'ниже порога');
    f.mp = 5000;
    wait(battle, cd - 1);
    near(f.mp, 5000, 'перезарядка');
    wait(battle, 1.1);
    near(f.mp, 5000 + gain, 'снова готов');
  }
});

test('Крепкая стойка: первые t секунд урон ниже, яд второй раз не снижается', () => {
  const battle = wearing({ opening: 16 });
  battle.time = x('opening').t;
  near(hurt(battle, 1000), 840, 'удар');
  near(hurt(battle, 1000, 'Яд'), 1000, 'яд');
  battle.time += 0.05;
  near(hurt(battle, 1000), 1000, 'время вышло');
  near(hurt(wearing({}), 1000), 1000, 'без свойства');
});

test('Запас бойца: щит в начале боя', () => {
  near(wearing({ startShield: 10 }, { v: { shp: 20 } }).fighters[0].sh, 12000, 'щит');
  assert.equal(wearing({}).fighters[0].sh, 0);
});

test('Гнилая кровь: t секунд после попадания лечение врага слабее, и обычное тоже', () => {
  for (const [sx, part] of [[{ rot: 35 }, 0.65], [{}, 1]]) {
    const battle = wearing(sx);
    const [f, e] = battle.fighters;
    e.hp = 10000;
    strike(battle, f, 0, 'Проверка');
    for (const [time, n, want] of [[1, 'reg', part], [1, 'Лечение', part], [x('rot').t, 'Лечение', 1]]) {
      battle.time = time;
      const hp = e.hp;
      heal(battle, e, 1000, n);
      near(e.hp - hp, 1000 * want, `${n}, ${time} с`);
    }
  }
});

test('Хрустальная капля: крит дает щит, не чаще раза в t секунд, больший щит остается', () => {
  const { t } = x('critShield');
  const battle = wearing({ critShield: 2 }, { v: { cr: 100, shp: 50 } });
  const [f] = battle.fighters;
  for (const [time, was, want] of [[0, 0, 3000], [t - 0.1, 0, 0], [t, 0, 3000], [t * 2, 9000, 9000]]) {
    battle.time = time;
    f.sh = was;
    strike(battle, f, 1, 'Проверка');
    near(f.sh, want, `${time} с`);
  }
  const plain = wearing({ critShield: 2 });
  strike(plain, plain.fighters[0], 1, 'Проверка');
  assert.equal(plain.fighters[0].sh, 0, 'без крита');
});

test('Чуткий слух, На грани и Кровавый голод складываются', () => {
  const battle = wearing({ keenEar: 16, brink: 20 });
  const [f, e] = battle.fighters;
  near(attackRate(battle, f), 1, 'без условий');
  e.d.v.acc = 0;
  strike(battle, e, 1, 'Проверка');
  near(attackRate(battle, f), 1.16, 'враг промахнулся');
  f.hp = f.d.hpM * (x('brink').hp / 100) - 1;
  near(attackRate(battle, f), 1.36, 'и мало здоровья');
  near(castTime(battle, f, 1.36, 100), 1, 'подготовка умения');
  Object.assign(f, { rage: 5, rageT: 99 });
  near(attackRate(battle, f), 1.36 + (5 * EFFECTS.s1v) / 100, 'и голод');
  battle.time = x('keenEar').t;
  near(attackRate(battle, f), 1.2 + (5 * EFFECTS.s1v) / 100, 'слух кончился');
});
