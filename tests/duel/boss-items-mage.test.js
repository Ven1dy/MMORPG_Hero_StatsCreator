/**
 * Вещи с боссов мага и список особенностей, которые в бою один на один ничего не меняют.
 */
import { actAlone, isNear, placeAt, plainFighter, records, startBattle } from './battle.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EFFECTS, GAME } from '../../src/character/data/game.js';
import { fight } from '../../src/duel/engine/fight.js';
import { takeDamage } from '../../src/duel/engine/health.js';
import { SKILLS } from '../../src/duel/engine/skills.js';
import { strike } from '../../src/duel/engine/strike.js';

const HALF = 1000 * (GAME.PVP / 100);

const near = (a, b, label) => assert.ok(isNear(a, b), `${label}: ${a}, а нужно ${b}`);

const mage = (boss, more = {}) =>
  placeAt(startBattle(plainFighter('m', { boss, ...more }), plainFighter('w')), 15);

/* Урон одного удара силой 1 */
const blow = (battle, x) => (strike(battle, battle.fighters[0], 1, 'Проверка', x), battle.log.at(-1).v);

test('Венец двух солнц: с любым посохом летит еще один огненный шар', () => {
  for (const [boss, wp, balls] of [[['head'], -1, 1], [['head'], 2, 2], [[], -1, 1], [['head'], 0, 1], [['head'], 4, 1]]) {
    const battle = mage(boss, { wp });
    const f = battle.fighters[0];
    f.cd.big = 99;
    actAlone(battle, 4, () => f.balls === 1);
    const list = records(battle, 'dmg');
    assert.equal(list.length, balls + (boss.length ? 1 : 0), `вещи ${boss}, посох ${wp}`);
    if (!boss.length) continue;
    assert.equal(list.at(-1).n, 'Огненный шар');
    near(list.at(-1).v, (list[0].v * EFFECTS.bmhe) / 100, `шар, посох ${wp}`);
  }
});

test('Метеорит огненный с любым посохом: мантия усиливает, защита от огня режет', () => {
  for (const wp of [-1, 0, 1, 2, 3, 4]) {
    const battle = placeAt(startBattle(plainFighter('m', { wp, boss: ['shoulders'] }), plainFighter('w', { v: { rfi: 20, ric: 10 } })), 15);
    strike(battle, battle.fighters[0], 1, 'Метеорит');
    near(battle.log.at(-1).v, HALF * (1 + EFFECTS.bmsh / 100) * 0.8, `посох ${wp}`);
  }
});

test('Мантия пепла: огонь сильнее, ледяная волна слабее, другие стихии без изменений', () => {
  for (const wp of [-1, 2]) near(blow(mage(['shoulders'], { wp })), HALF * (1 + EFFECTS.bmsh / 100), 'огонь');
  for (const wp of [0, 3, 4]) near(blow(mage(['shoulders'], { wp })), HALF, `посох ${wp}`);
  near(blow(mage(['shoulders']), { ice: 1 }), HALF * (1 - EFFECTS.bmsi / 100), 'волна');
  near(blow(mage([])), HALF, 'без вещи');
});

test('Оковы времени: каждое пятое заклинание почти мгновенное', () => {
  const casts = boss => {
    const battle = mage(boss);
    const f = battle.fighters[0];
    f.cd.big = 999;
    const list = [];
    let last = null;
    actAlone(battle, 40, () => {
      if (f.cast && f.cast !== last) list.push(f.cast.t - battle.time);
      last = f.cast;
      return list.length === 10;
    });
    return list;
  };
  const quick = casts(['bracers']);
  quick.forEach((s, i) => assert.equal(s < 0.1, (i + 1) % EFFECTS.bmbr === 0, `заклинание ${i + 1}: ${s} с`));
  assert.ok(casts([]).every(s => s > 0.5));
});

test('Поножи прилива: 30% урона забирает мана, без маны - здоровье', () => {
  const battle = mage(['legs']);
  const [f, e] = battle.fighters;
  takeDamage(battle, f, 1000, e, 'Проверка');
  near(f.d.mpM - f.mp, 10 * EFFECTS.bmle, 'мана');
  near(f.d.hpM - f.hp, 1000 - 10 * EFFECTS.bmle, 'здоровье');
  const dry = mage(['legs'], { mp: 100 });
  takeDamage(dry, dry.fighters[0], 1000, dry.fighters[1], 'Проверка');
  assert.deepEqual([dry.fighters[0].mp, dry.fighters[0].d.hpM - dry.fighters[0].hp], [0, 900]);
});

test('Сердце Вулкана, 3 вещи: каждый третий шар вдвое сильнее', () => {
  for (const trio of [3, 2]) {
    const battle = mage([], { trio });
    battle.fighters[0].cd.big = 999;
    actAlone(battle, 40, () => battle.fighters[0].balls === 6);
    records(battle, 'dmg').forEach((r, i) => {
      const strong = trio === 3 && (i + 1) % EFFECTS.tmn === 0;
      near(r.v, HALF * SKILLS.m.hit[2] * (strong ? EFFECTS.tmv : 1), `шар ${i + 1}`);
      assert.equal(r.x, strong ? 'big' : 'ball');
    });
  }
});

/* Рассчитаны на группу, толпу или бег по миру: в дуэли бой с ними и без них одинаковый.
   Появится действие в дуэли - перенеси строку в проверку этого действия */
const IDLE = [
  ['w', { wp: 2 }, 'Громовержец'],
  ['w', { sets: { 0: 6 } }, 'Золотой лев, 6 вещей'],
  ['w', { boss: ['shoulders'] }, 'Плечи обвала'],
  ['a', { wp: 2 }, 'Буревестник'],
  ['a', { boss: ['head'] }, 'Око Дракона'],
  ['a', { boss: ['shoulders'] }, 'Перья Небесного Кита'],
  ['a', { boss: ['feet'] }, 'Следы Дракона'],
  ['m', { wp: 0 }, 'Око бури'],
  ['m', { wp: 1 }, 'Сердце зимы'],
  ['m', { wp: 3 }, 'Голос пустоты'],
  ['m', { boss: ['chest'] }, 'Риза бури'],
  ['m', { boss: ['hands'] }, 'Ладони Вулкана'],
  ['m', { boss: ['feet'] }, 'Шаги Вулкана'],
];

test('особенности против толпы не меняют бой один на один', () => {
  const rough = { v: { cr: 30, eva: 10, acc: 95 }, hp: 12000 };
  for (const [c, set, name] of IDLE)
    for (const enemy of ['w', 'a', 'm'])
      for (const seed of [1, 2]) {
        const result = extra => {
          const r = fight(plainFighter(c, { ...rough, ...extra }), plainFighter(enemy, rough), seed);
          return [r.win, r.t, ...r.hp, ...r.mp];
        };
        assert.deepEqual(result(set), result({}), `${name} против ${enemy}, seed ${seed}`);
      }
});
