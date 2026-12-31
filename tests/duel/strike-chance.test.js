/**
 * Шансы одного удара: меткость, уклонение, парирование, блок, крит и их пределы.
 */
import { plainFighter, startBattle } from './battle.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CAPS } from '../../src/character/data/caps.js';
import { strike } from '../../src/duel/engine/strike.js';

/* Что вышло при постоянном броске roll процентов: st - счетчики нападающего */
function outcome(a, b, roll, before = () => {}) {
  const battle = startBattle(plainFighter(a.c ?? 'w', a), plainFighter(b.c ?? 'a', b), roll / 100);
  before(...battle.fighters, battle);
  strike(battle, battle.fighters[0], 1, 'Проверка');
  return battle.fighters[0].st;
}

/* Событие key случается при броске ниже chance и не случается при броске выше */
function threshold(key, chance, a, b, label) {
  if (chance > 0) assert.equal(outcome(a, b, chance - 0.01)[key], 1, `${label}: бросок ниже ${chance}`);
  assert.equal(outcome(a, b, chance + 0.01)[key], 0, `${label}: бросок выше ${chance}`);
}

/* Промах наоборот: при броске ниже шанса попасть удар попадает */
function hitChance(chance, a, b, label) {
  assert.equal(outcome(a, b, chance - 0.01).miss, 0, `${label}: попадание при броске ниже ${chance}`);
  assert.equal(outcome(a, b, chance + 0.01).miss, 1, `${label}: промах при броске выше ${chance}`);
}

test('шанс попасть: меткость минус уклонение, предел уклонения 60%', () => {
  hitChance(70, { v: { acc: 90 } }, { v: { eva: 20 } }, 'меткость 90, уклонение 20');
  hitChance(100 - CAPS.eva, { v: { acc: 100 } }, { v: { eva: 500 } }, 'предел уклонения');
  hitChance(95, { v: { acc: 115 } }, { v: { eva: 20 } }, 'лишняя меткость перекрывает уклонение');
});

test('шанс попасть не ниже 20%', () => {
  hitChance(20, { v: { acc: 50 } }, { v: { eva: 500 } }, 'слабая меткость');
});

test('удар с меткой sure не промахивается', () => {
  const battle = startBattle(plainFighter('a', { v: { acc: 0 } }), plainFighter('m', { v: { eva: 60 } }), 0.99);
  strike(battle, battle.fighters[0], 1, 'Дракон', { sure: 1 });
  assert.equal(battle.fighters[0].st.miss, 0);
});

test('парирует только воин только удар воина, предел 50%', () => {
  threshold('par', 30, { c: 'w' }, { c: 'w', v: { par: 30 } }, 'парирование 30');
  threshold('par', CAPS.par, { c: 'w' }, { c: 'w', v: { par: 500 } }, 'предел');
  for (const [a, b] of ['aw', 'mw', 'wa', 'wm'])
    assert.equal(outcome({ c: a }, { c: b, v: { par: 500 } }, 1).par, 0, `${a} бьет ${b}`);
});

test('блокирует только воин, предел 75%', () => {
  for (const c of ['w', 'a', 'm']) {
    threshold('blk', 40, { c }, { c: 'w', v: { blk: 40 } }, `${c}: блок 40`);
    threshold('blk', CAPS.blk, { c }, { c: 'w', v: { blk: 500 } }, `${c}: предел`);
    assert.equal(outcome({ c }, { c: 'a', v: { blk: 500 } }, 1).blk, 0, `${c}: лучник без щита`);
  }
});

test('оглушенный воин не парирует и не блокирует', () => {
  const stunned = (f, e) => (e.stun = 5);
  const guard = { c: 'w', v: { par: 50, blk: 75 } };
  assert.equal(outcome({ c: 'w' }, guard, 1, stunned).par, 0);
  assert.equal(outcome({ c: 'a' }, guard, 1, stunned).blk, 0);
});

test('шанс крита до 100%, стойкость умножает его и ограничена 90%', () => {
  threshold('crit', 35, { v: { cr: 35 } }, {}, 'крит 35');
  threshold('crit', 20, { v: { cr: 40 } }, { v: { res: 50 } }, 'стойкость 50');
  threshold('crit', 100 - CAPS.res, { v: { cr: 900 } }, { v: { res: 900 } }, 'оба предела');
  assert.equal(outcome({ v: { cr: 900 } }, {}, 99.99).crit, 1, 'крит 100%');
});

test('по неуязвимому и по мертвому удар не засчитывается', () => {
  assert.equal(outcome({}, {}, 50, (f, e) => (e.imm = 1)).hit, 0);
  assert.equal(outcome({}, {}, 50, (f, e) => (e.hp = 0)).hit, 0);
});

test('доли на многих ударах сходятся с шансами', () => {
  const N = 20000;
  const a = plainFighter('w', { v: { acc: 90, cr: 40 } });
  const b = plainFighter('w', { v: { eva: 20, par: 25, blk: 50, res: 50 }, hp: 1e12 });
  const battle = startBattle(a, b, 3);
  const { st } = battle.fighters[0];
  for (let i = 0; i < N; i++) strike(battle, battle.fighters[0], 1, 'Проверка');
  const passed = N - st.miss - st.par;
  for (const [label, now, want] of [
    ['промахи', st.miss / N, 0.3],
    ['парирование', st.par / (N - st.miss), 0.25],
    ['блок', st.blk / passed, 0.5],
    ['криты', st.crit / passed, 0.2],
  ])
    assert.ok(Math.abs(now - want) < 0.015, `${label}: ${now}, а нужно ${want}`);
});
