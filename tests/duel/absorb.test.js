/**
 * Поглощение: каждое число режет только свой вид удара, в бою и в оценке.
 */
import { arenaFighter, isNear, plainFighter, startBattle } from './battle.js';
import { heroAt, resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { CLASS_IDS } from '../../src/character/data/classes.js';
import { GAME } from '../../src/character/data/game.js';
import { TARGETS, damageFrom, foeFor } from '../../src/character/rules/worth-fight.js';
import { gainOf } from '../../src/character/rules/worth.js';
import { fightMany } from '../../src/duel/engine/fight.js';
import { strike } from '../../src/duel/engine/strike.js';

const PVP = GAME.PVP / 100,
  OWN = { w: 'fme', a: 'fra', m: 'fma' },
  MOB = ['pfm', 'pfr', 'pfs'];

const same = (now, want, label) => assert.ok(isNear(now, want), `${label}: ${now}, а нужно ${want}`);

/* Урон одного удара бойца класса c по цели с характеристиками v */
function hit(c, v = {}) {
  const battle = startBattle(plainFighter(c), plainFighter('a', { v }));
  strike(battle, battle.fighters[0], 1, 'Проверка');
  return battle.log.filter(r => r.i === 0 && r.k === 'dmg').reduce((s, r) => s + r.v, 0);
}

beforeEach(() => resetHero());

test('на арене каждое режет удар только своего класса', () => {
  for (const c of CLASS_IDS) {
    const plain = hit(c);
    for (const [k, id] of Object.entries(OWN)) same(hit(c, { [id]: 100 }), plain - (k === c ? 100 * PVP : 0), `${c} ${id}`);
    for (const id of MOB) same(hit(c, { [id]: 100 }), plain, `${c} ${id}`);
  }
});

test('складывается с прямым снижением урона, но половина удара проходит', () => {
  for (const c of CLASS_IDS) {
    const plain = hit(c);
    same(hit(c, { [OWN[c]]: 100, dmrf: 60 }), plain - 160 * PVP, `${c}: сумма`);
    same(hit(c, { [OWN[c]]: 9999, dmrf: 9999 }), plain / 2, `${c}: предел`);
  }
});

test('оценка: обычное полезно против всех, поглощение от монстров - только против монстров', () => {
  for (const c of CLASS_IDS) {
    const R = heroAt(c);
    for (const target in TARGETS) {
      for (const id of Object.values(OWN)) assert.ok(gainOf(R, id, 10, target).ehp > 0, `${c} ${target} ${id}`);
      for (const id of MOB) assert.equal(gainOf(R, id, 10, target).ehp > 0, target !== 'player', `${c} ${target} ${id}`);
    }
  }
});

test('сила монстра подобрана под героя и с поглощением', () => {
  for (const c of CLASS_IDS)
    for (const id of [...Object.values(OWN), ...MOB]) {
      const R = heroAt(c),
        S = { ...R, v: { ...R.v, [id]: 60 } };
      for (const target of ['mob', 'boss']) same(S.hp / damageFrom(S, foeFor(S, target))[1], TARGETS[target].kill, `${c} ${target} ${id}`);
    }
});

test('в бою помогает против своего класса и не меняет бой с чужим', () => {
  for (const c of CLASS_IDS) {
    const fights = v => {
      const d = arenaFighter('a');
      return fightMany({ ...d, v: { ...d.v, ...v } }, arenaFighter(c), 200, {}, 7).w[0];
    };
    for (const id of Object.values(OWN))
      if (id === OWN[c]) assert.ok(fights({ [id]: 100 }) > fights({}), `${c} ${id}`);
      else assert.equal(fights({ [id]: 100 }), fights({}), `${c} ${id}`);
  }
});
