/**
 * Сила одного удара: защита, пробивание, стойкость, закалка, сопротивления, блок, крит, прибавки.
 */
import { isNear, plainFighter, startBattle } from './battle.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CAPS } from '../../src/character/data/caps.js';
import { GAME } from '../../src/character/data/game.js';
import { SKILLS, STAFF_RESISTS } from '../../src/duel/engine/skills.js';
import { strike } from '../../src/duel/engine/strike.js';

/* Удар силой 1 при урон 1000: половина, потому что урон по игрокам режется */
const BASE = 1000 * (GAME.PVP / 100);

/* Урон одного удара. a и b - настройки бойцов, roll - постоянный бросок, before - подготовка */
function hit(a, b = {}, { roll = 0.5, x, before = () => {} } = {}) {
  const battle = startBattle(plainFighter(a.c ?? 'w', a), plainFighter(b.c ?? 'a', b), roll);
  const [f, e] = battle.fighters;
  before(f, e, battle);
  strike(battle, f, 1, 'Проверка', x);
  return battle.log.filter(r => r.i === 0 && r.k === 'dmg').reduce((s, r) => s + r.v, 0);
}

const same = (now, want, label) => assert.ok(isNear(now, want), `${label}: ${now}, а нужно ${want}`);

test('удар без защиты: урон героя на долю урона по игрокам, разброс 8% в обе стороны', () => {
  same(hit({}), BASE, 'середина');
  same(hit({}, {}, { roll: 1e-9 }), BASE * 0.92, 'наименьший');
  same(hit({}, {}, { roll: 0.999999 }), BASE * 1.08, 'наибольший');
});

test('защита K режет половину урона, пробивание убирает ее долю до предела 80%', () => {
  const K = plainFighter('w').K;
  for (const [c, def, pen] of [['w', 'pd', 'pen'], ['a', 'pd', 'pen'], ['m', 'md', 'mpen']]) {
    const guarded = v => hit({ c, v: { [pen]: v } }, { [def]: K });
    same(guarded(0), BASE / 2, `${c}: защита`);
    same(guarded(50), BASE * (K / (K * 0.5 + K)), `${c}: пробивание 50%`);
    same(guarded(500), BASE * (K / (K * (1 - CAPS[pen] / 100) + K)), `${c}: предел пробивания`);
  }
  same(hit({ c: 'w' }, { md: K }), BASE, 'магзащита не режет меч');
  same(hit({ c: 'm' }, { pd: K }), BASE, 'броня не режет магию');
});

test('закалка уменьшает урон на свой процент, не больше 75%', () => {
  for (const c of ['w', 'a', 'm']) {
    same(hit({ c }, { v: { tgh: 30 } }), BASE * 0.7, `${c} 30%`);
    same(hit({ c }, { v: { tgh: 200 } }), BASE * (1 - CAPS.tgh / 100), `${c} предел`);
  }
});

test('каждый посох встречает свое сопротивление, ледяная волна - защиту от льда', () => {
  STAFF_RESISTS.forEach((id, wp) => {
    for (const other of STAFF_RESISTS)
      same(hit({ c: 'm', wp }, { v: { [other]: 20 } }), BASE * (other === id ? 0.8 : 1), `посох ${wp}, ${other}`);
    same(hit({ c: 'm', wp }, { v: { [id]: 300 } }), BASE * (1 - CAPS[id] / 100), `посох ${wp}, предел`);
    same(hit({ c: 'm', wp }, { v: { ric: 20 } }, { x: { ice: 1 } }), BASE * 0.8, `посох ${wp}, волна`);
  });
  same(hit({ c: 'm' }, { v: { rfi: 20 } }), BASE * 0.8, 'обычный посох - огонь');
  same(hit({ c: 'w' }, { v: { rfi: 40, ric: 40, rli: 40, rdk: 40, rlt: 40 } }), BASE, 'меч не стихия');
});

test('крит усиливает удар на силу крита, стойкость к ней режет только прибавку', () => {
  const crit = (v, own = {}) => hit({ v: { cr: 100, cd: 260, ...own } }, { v });
  same(crit({}), BASE * 2.6, 'крит 260%');
  same(crit({ cdres: 50 }), BASE * 1.8, 'защита от силы крита 50%');
  same(crit({ cdres: 900 }), BASE * (2.6 - (1.6 * CAPS.cdres) / 100), 'предел защиты');
  same(crit({ cdres: 50 }, { cd: 90 }), BASE * 0.9, 'сила крита ниже 100% не меняется');
  same(crit({}, { exe: 100 }), BASE * 5.2, 'сверхкрит вдвое');
});

test('блок щитом гасит половину и силу блока, но не больше предела', () => {
  const block = blp => hit({ c: 'a' }, { c: 'w', v: { blk: 75, blp } });
  same(block(0), BASE * (1 - GAME.BLK / 100), 'обычный блок');
  same(block(20), BASE * (1 - (GAME.BLK + 20) / 100), 'сила блока 20%');
  same(block(500), BASE * (1 - Math.min(100, GAME.BLK + CAPS.blp) / 100), 'предел силы блока');
  same(hit({ c: 'm' }, { c: 'a', v: { blk: 75 } }), BASE, 'лучник без щита не блокирует');
});

test('глухая защита режет урон на долю из умения и заканчивается', () => {
  const guard = until => hit({}, { c: 'w' }, { before: (f, e) => (e.g = until) });
  same(guard(3), BASE * (1 - SKILLS.w.guard[2]), 'под защитой');
  same(guard(0), BASE, 'после защиты');
});

test('глобальный урон не режется броней, урон по игрокам усиливает все', () => {
  const K = plainFighter('w').K;
  same(hit({ v: { gd: 100 } }, { pd: K }), BASE / 2 + GAME.PVP, 'глобальный урон');
  same(hit({ v: { gd: 100, pvp: 20 } }, { pd: K }), (BASE / 2 + GAME.PVP) * 1.2, 'урон по игрокам');
  same(hit({ c: 'm', v: { el: 30 } }), BASE * 1.3, 'урон стихиями у мага');
  same(hit({ c: 'w', v: { el: 30 } }), BASE, 'урон стихиями у воина');
});

test('двойной удар бьет ровно два раза, против монстров и в спину прибавки не работают', () => {
  same(hit({ v: { dbl: 100 } }), BASE * 2, 'двойной удар');
  same(hit({ v: { pve: 90, boss: 90, back: 90, aoe: 90 } }), BASE, 'урон по монстрам, боссам, в спину, по площади');
});
