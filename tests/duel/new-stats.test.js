/**
 * Урон умений, обход щита и снижение урона: в бою, в оценке силы и в подсказках.
 */
import { actAlone, arenaFighter, isNear, placeAt, plainFighter, startBattle } from './battle.js';
import { heroAt, resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CAPS } from '../../src/character/data/caps.js';
import { EFFECTS, GAME } from '../../src/character/data/game.js';
import { explainStat } from '../../src/character/rules/explain/index.js';
import { gainOf } from '../../src/character/rules/worth.js';
import { recalc } from '../../src/character/totals.js';
import { fightMany } from '../../src/duel/engine/fight.js';
import { takeDamage } from '../../src/duel/engine/health.js';
import { SKILLS, STAFF_SPELLS } from '../../src/duel/engine/skills.js';
import { strike } from '../../src/duel/engine/strike.js';

const BASE = 1000 * (GAME.PVP / 100);

const same = (now, want, label) => assert.ok(isNear(now, want), `${label}: ${now}, а нужно ${want}`);

/* Урон одного удара с именем n */
function hit(a, b, n = 'Проверка') {
  const battle = startBattle(plainFighter(a.c ?? 'w', a), plainFighter(b.c ?? 'a', b));
  strike(battle, battle.fighters[0], 1, n);
  return battle.log.filter(r => r.i === 0 && r.k === 'dmg').reduce((s, r) => s + r.v, 0);
}

test('урон умений усиливает умения с перезарядкой, обычные удары прежние', () => {
  const S = SKILLS;
  for (const [c, n] of [['w', S.w.dash[0]], ['w', S.w.heavy[0]], ['a', S.a.aim[0]], ['m', S.m.big[0]], ['m', S.m.nova[0]]])
    same(hit({ c, v: { skd: 40 } }, {}, n), BASE * 1.4, n);
  for (const [c, n] of [['w', S.w.hit[0]], ['a', S.a.hit[0]], ['m', 'Искра'], ...STAFF_SPELLS.map(n => ['m', n])])
    same(hit({ c, v: { skd: 40 } }, {}, n), BASE, n);
  same(hit({ v: { skd: 40, gd: 100 } }, {}, S.w.heavy[0]), BASE * 1.4 + GAME.PVP, 'глобальный урон не растет');
});

test('обход щита уменьшает шанс блока, предел 75%', () => {
  const blocked = (sbc, roll) => {
    const battle = startBattle(plainFighter('a', { v: { sbc } }), plainFighter('w', { v: { blk: 60 } }), roll / 100);
    strike(battle, battle.fighters[0], 1, 'Проверка');
    return battle.fighters[0].st.blk;
  };
  for (const [sbc, chance] of [[0, 60], [50, 30], [500, 60 * (1 - CAPS.sbc / 100)]]) {
    assert.equal(blocked(sbc, chance - 0.01), 1, `обход ${sbc}: бросок ниже ${chance}`);
    assert.equal(blocked(sbc, chance + 0.01), 0, `обход ${sbc}: бросок выше ${chance}`);
  }
});

test('снижение урона режет удар, глобальный урон и отражение, предел 30%', () => {
  for (const c of ['w', 'a', 'm']) same(hit({ c }, { v: { dmr: 20 } }), BASE * 0.8, c);
  same(hit({}, { v: { dmr: 500 } }), BASE * (1 - CAPS.dmr / 100), 'предел');
  same(hit({ v: { gd: 100 } }, { v: { dmr: 20 } }), (BASE + GAME.PVP) * 0.8, 'глобальный урон');
  same(hit({}, { v: { dmr: 20, tgh: 50 } }), BASE * 0.4, 'вместе с закалкой');
  const battle = startBattle(plainFighter('w', { v: { dmr: 20 } }), plainFighter('a', { v: { thr: 50 } }));
  strike(battle, battle.fighters[0], 1, 'Проверка');
  same(100000 - battle.fighters[0].hp, BASE * 0.5 * 0.8, 'отражение');
});

test('огонь снижается, яд от удара не режется второй раз', () => {
  const burn = startBattle(plainFighter('a'), plainFighter('w', { v: { dmr: 20 } }));
  takeDamage(burn, burn.fighters[1], 100, burn.fighters[0], 'Огонь', { x: 'dot' });
  same(100000 - burn.fighters[1].hp, 80, 'огонь');
  const poison = dmr => {
    const battle = placeAt(startBattle(plainFighter('a', { wp: 0 }), plainFighter('m', { v: { dmr } })), 20);
    strike(battle, battle.fighters[0], 1, 'Проверка');
    const before = battle.fighters[1].hp;
    battle.fighters.reverse();
    battle.fighters[0].stun = 99;
    actAlone(battle, EFFECTS.a0t - 1);
    return before - battle.fighters[0].hp;
  };
  const full = poison(0);
  assert.ok(full > 0, 'яд действует');
  same(poison(20), full * 0.8, 'яд слабее ровно на 20%');
});

test('в оценке и в бою тысяч ударов прибавка помогает', () => {
  resetHero();
  for (const c of ['w', 'a', 'm']) {
    const R = heroAt(c);
    for (const target of ['player', 'mob', 'boss']) {
      assert.ok(gainOf(R, 'skd', 10, target).dps > 0, `${c} ${target}: урон умений`);
      assert.ok(gainOf(R, 'dmr', 10, target).ehp > 5, `${c} ${target}: снижение урона`);
    }
    assert.equal(gainOf(R, 'sbc', 10, 'player').dps > 0, c === 'w', `${c}: обход щита нужен против щита`);
  }
  const rich = (c, v) => {
      const d = arenaFighter(c);
      return { ...d, v: { ...d.v, ...v } };
    },
    wins = v => fightMany(rich('a', v), arenaFighter('w'), 200, {}, 7).w[0],
    plain = wins({});
  for (const v of [{ skd: 50 }, { sbc: 75 }, { dmr: 30 }]) assert.ok(wins(v) > plain, `${JSON.stringify(v)}: побед ${wins(v)} против ${plain}`);
});

test('подсказка называет действие и предел, пометки «Пока только число» больше нет', () => {
  for (const cls of ['w', 'a', 'm']) {
    resetHero({ cls });
    recalc();
    for (const id of ['skd', 'sbc', 'dmr']) {
      const x = explainStat(id);
      assert.equal(x.gives.length, 2, id);
      assert.doesNotMatch(x.notes.join(' '), /Пока только число/, id);
      assert.equal(x.cap, CAPS[id] ?? null, id);
    }
  }
});
