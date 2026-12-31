/**
 * Особенности оружия 50 уровня: каждая срабатывает с тем числом, что в описании.
 */
import { actAlone, isNear, placeAt, plainFighter, records, startBattle } from './battle.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EFFECTS, GAME } from '../../src/character/data/game.js';
import { SKILLS } from '../../src/duel/engine/skills.js';
import { stepFighter } from '../../src/duel/engine/step.js';
import { strike } from '../../src/duel/engine/strike.js';

const HALF = 1000 * (GAME.PVP / 100);

const near = (a, b, label) => assert.ok(isNear(a, b), `${label}: ${a}, а нужно ${b}`);

const duelOf = (c, wp, set = {}, enemy = {}, meters = 2, roll = 0.5) =>
  placeAt(startBattle(plainFighter(c, { wp, ...set }), plainFighter(enemy.c ?? 'w', enemy), roll), meters);

/* Урон одного удара силой 1 */
function blow(battle) {
  const from = battle.log.length;
  strike(battle, battle.fighters[0], 1, 'Проверка');
  return battle.log.slice(from).find(r => r.k === 'dmg')?.v;
}

/* Прожить второму бойцу seconds секунд, не действуя: идут только яд и огонь */
function suffer(battle, seconds) {
  const e = battle.fighters[1];
  e.stun = 1e9;
  for (let i = 0; i < seconds * 20; i++) {
    battle.time += 0.05;
    stepFighter(battle, e);
  }
}

test('Клятва льва: щит 5% здоровья раз в 20 с, сила щитов увеличивает его', () => {
  const battle = duelOf('w', 0, { v: { shp: 50 } });
  const f = battle.fighters[0];
  actAlone(battle, 50);
  const list = records(battle, 'buff', 'Львиный рык');
  assert.equal(list.length, 3, 'на 5, 25 и 45 секунде');
  near(list[1].t - list[0].t, EFFECTS.w0e, 'промежуток');
  near(f.sh, ((f.d.hpM * EFFECTS.w0v) / 100) * 1.5, 'щит');
});

test('щит принимает урон раньше здоровья', () => {
  const battle = duelOf('w', -1);
  const e = battle.fighters[1];
  e.sh = HALF * 1.5;
  blow(battle);
  assert.deepEqual([e.hp, e.sh], [e.d.hpM, HALF * 0.5]);
  near(blow(battle), HALF * 0.5, 'остаток урона');
  assert.equal(e.sh, 0);
});

test('Багровая жатва: крит лечит на 3% урона, обычный удар нет', () => {
  for (const cr of [100, 0]) {
    const battle = duelOf('w', 1, { v: { cr } });
    const f = battle.fighters[0];
    f.hp = 50000;
    const v = blow(battle);
    near(f.hp, 50000 + (cr ? (v * EFFECTS.w1v) / 100 : 0), `крит ${cr}%`);
  }
});

test('Палач королей: урон выше на 25% только ниже 30% здоровья', () => {
  const battle = duelOf('w', 3);
  const e = battle.fighters[1];
  e.hp = e.d.hpM * (EFFECTS.w3t / 100 + 0.01);
  near(blow(battle), HALF, 'выше порога');
  e.hp = e.d.hpM * (EFFECTS.w3t / 100 - 0.01);
  near(blow(battle), HALF * (1 + EFFECTS.w3v / 100), 'ниже порога');
});

test('Ледяное эхо: замедляет на 10%, каждый пятый удар замораживает на 1 с', () => {
  const battle = duelOf('w', 4);
  const e = battle.fighters[1];
  for (let i = 1; i <= EFFECTS.w4n; i++) {
    assert.equal(e.stun, 0, `до удара ${i}`);
    blow(battle);
    near(e.slow, EFFECTS.w4s / 100, 'замедление');
  }
  near(e.stun, EFFECTS.w4t, 'заморозка');
  assert.equal(records(battle, 'ctl', 'Ледяной плен').length, 1);
});

test('Шепот леса: яд наносит 30% удара за 6 с, до трех сразу, защита от яда режет', () => {
  const poison = (hits, v = {}, own = {}) => {
    const battle = duelOf('a', 0, { v: own }, { v });
    for (let i = 0; i < hits; i++) blow(battle);
    const hp = battle.fighters[1].hp;
    suffer(battle, EFFECTS.a0t + 1.1);
    return hp - battle.fighters[1].hp;
  };
  const one = (HALF * EFFECTS.a0v) / 100;
  const about = (now, want, label) => assert.ok(Math.abs(now / want - 1) < 0.01, `${label}: ${now}, а нужно ${want}`);
  about(poison(1), one, 'один');
  about(poison(3), one * 3, 'три');
  about(poison(6), one * 3, 'не больше трех');
  about(poison(1, { rna: 40 }), one * 0.6, 'защита от яда');
  about(poison(1, {}, { dot: 50 }), one * 1.5, 'периодический урон');
});

test('Соколиный взор: до +30% урона на 25 м', () => {
  for (const [meters, part] of [[0, 0], [12.5, 0.5], [25, 1], [40, 1]])
    near(blow(duelOf('a', 1, {}, {}, meters)), HALF * (1 + (EFFECTS.a1v / 100) * part), `${meters} м`);
});

test('Тень луны: после уклонения следующий выстрел критический', () => {
  const battle = duelOf('w', -1, { v: { acc: 0 } }, { c: 'a', wp: 3 }, 2, 0.9);
  const [f, e] = battle.fighters;
  strike(battle, f, 1, 'Мимо');
  assert.equal(f.st.miss, 1);
  strike(battle, e, 1, 'Из тени');
  strike(battle, e, 1, 'Обычный');
  assert.deepEqual(battle.log.filter(r => r.i === 1).map(r => [r.n, r.cr]), [['Из тени', true], ['Обычный', false]]);
});

test('Солнечная тетива: снимает по 3% брони, до 15%', () => {
  const battle = duelOf('a', 4, {}, { pd: 1000 });
  const { K } = battle.fighters[0].d;
  for (let i = 0; i < 8; i++) {
    const def = 1000 * (1 - Math.min(EFFECTS.a4m, i * EFFECTS.a4v) / 100);
    near(blow(battle), HALF * (1 - def / (def + K)), `удар ${i + 1}`);
  }
});

test('Первое пламя: два шара по 65% урона', () => {
  const battle = duelOf('m', 2, {}, {}, 15);
  battle.fighters[0].cd.big = 99;
  actAlone(battle, 4, () => battle.fighters[0].balls === 1);
  const list = records(battle, 'dmg', 'Огненный шар');
  assert.equal(list.length, 2);
  list.forEach(r => near(r.v, (HALF * SKILLS.m.hit[2] * EFFECTS.m2v) / 100, 'шар'));
});

test('Рассветный посох: лишняя мана становится щитом, до 20% здоровья', () => {
  const battle = duelOf('m', 4, { mpr: 8 });
  const f = battle.fighters[0];
  f.stun = 1e9;
  actAlone(battle, 10.1);
  near(f.sh, f.d.mpM * 0.08, 'первое восстановление');
  actAlone(battle, 40);
  near(f.sh, (f.d.hpM * EFFECTS.m4v) / 100, 'предел');
  const other = duelOf('m', 3, { mpr: 8 });
  other.fighters[0].stun = 1e9;
  actAlone(other, 10.1);
  assert.equal(other.fighters[0].sh, 0, 'у другого посоха щита нет');
});
