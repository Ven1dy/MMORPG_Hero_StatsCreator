/**
 * Пары «число и процент»: урон, мана, защита, сила крита, защита от нее и снижение урона. Расчет героя, бой, оценка и подсказки.
 */
import { arenaFighter, isNear, plainFighter, startBattle } from './battle.js';
import { heroAt, resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { CLASS_IDS } from '../../src/character/data/classes.js';
import { GAME } from '../../src/character/data/game.js';
import { explainStat } from '../../src/character/rules/explain/index.js';
import { choicesFor, setProp } from '../../src/character/rules/props.js';
import { TARGETS, damageFrom, foeFor } from '../../src/character/rules/worth-fight.js';
import { gainOf, withMore } from '../../src/character/rules/worth.js';
import { hero, slotsFor } from '../../src/character/state.js';
import { recalc, totals } from '../../src/character/totals.js';
import { fightMany } from '../../src/duel/engine/fight.js';
import { strike } from '../../src/duel/engine/strike.js';

const PVP = GAME.PVP / 100,
  BASE = 1000 * PVP,
  PAIRS = ['dmg', 'mpp', 'pdf', 'pdp', 'mdf', 'mdp', 'cdf', 'cdrf', 'dmrf'];

const same = (now, want, label) => assert.ok(isNear(now, want), `${label}: ${now}, а нужно ${want}`);

/* Урон одного удара. Сила крита у бойцов 200%, крит включается шансом 100 */
function hit(a, b) {
  const battle = startBattle(plainFighter('w', a), plainFighter('a', b));
  strike(battle, battle.fighters[0], 1, 'Проверка');
  return battle.log.filter(r => r.i === 0 && r.k === 'dmg').reduce((s, r) => s + r.v, 0);
}

/* Поставить характеристику на первую вещь, которая ее принимает, и пересчитать героя */
function wear(cls, id) {
  resetHero({ cls, lv: 50, q: 10 });
  const s = slotsFor(cls).find(x => choicesFor(cls, x).includes(id));
  setProp(cls, s, 0, id, hero.by[cls]);
  recalc();
}

beforeEach(() => resetHero());

test('прямое число крита прибавляется только к криту', () => {
  same(hit({ v: { cr: 100 } }, {}), BASE * 2, 'обычный крит');
  same(hit({ v: { cr: 100, cdf: 300 } }, {}), BASE * 2 + 300 * PVP, 'крит с числом');
  same(hit({ v: { cdf: 300 } }, {}), BASE, 'удар без крита');
});

test('защита от крита режет прибавку крита, но не сам удар', () => {
  const v = { cr: 100 };
  same(hit({ v }, { v: { cdrf: 300 } }), BASE * 2 - 300 * PVP, 'число');
  same(hit({ v }, { v: { cdres: 50, cdrf: 300 } }), BASE * 1.5 - 300 * PVP, 'вместе с процентом');
  same(hit({ v }, { v: { cdrf: 99999 } }), BASE, 'крит не слабее обычного удара');
  same(hit({}, { v: { cdrf: 300 } }), BASE, 'удар без крита');
});

test('прямое снижение урона: число с каждого удара, но половина проходит', () => {
  same(hit({}, { v: { dmrf: 100 } }), BASE - 100 * PVP, 'число');
  same(hit({}, { v: { dmrf: 100, dmr: 20 } }), (BASE - 100 * PVP) * 0.8, 'вместе с процентом');
  same(hit({}, { v: { dmrf: 99999 } }), BASE / 2, 'предел');
});

test('надетая характеристика меняет свой итог', () => {
  const OWN = { dmg: 'atk', mpp: 'mp', pdf: 'pd', pdp: 'pd', mdf: 'md', mdp: 'md', cdf: 'dps' };
  for (const c of CLASS_IDS)
    for (const id in OWN) {
      wear(c, id);
      assert.ok(totals.v[id] > 0, `${c} ${id}`);
      const by = { ...hero.by[c], p: {} },
        plain = heroAt(c, 50, 10, 0, by);
      assert.ok(totals[OWN[id]] > plain[OWN[id]] || id === 'dmg' || id === 'cdf', `${c} ${id}: ${totals[OWN[id]]} и ${plain[OWN[id]]}`);
    }
});

test('оценка прибавки совпадает с настоящим расчетом формулы', () => {
  const R = heroAt('w', 50, 10);
  same(withMore(R, 'pdf', 100).pd, R.pd + 100 * (1 + R.sum('pdp') / 100), 'число');
  same(withMore(R, 'pdp', 10).pd, R.pd * 1.1, 'процент');
  same(withMore(R, 'dmg', 10).atk, R.atk * 1.1, 'урон');
});

test('оценка: каждая полезна против своей цели, сила монстра подобрана под героя', () => {
  for (const c of CLASS_IDS) {
    const R = heroAt(c);
    for (const target in TARGETS) {
      for (const id of ['dmg', 'cdf']) assert.ok(gainOf(R, id, 10, target).dps > 0, `${c} ${target} ${id}`);
      for (const id of ['pdf', 'pdp', 'mdf', 'mdp', 'cdrf', 'dmrf']) assert.ok(gainOf(R, id, 10, target).ehp > 0, `${c} ${target} ${id}`);
    }
    const S = { ...R, v: { ...R.v, dmrf: 60, cdrf: 200 } };
    for (const target of ['mob', 'boss']) same(S.hp / damageFrom(S, foeFor(S, target))[1], TARGETS[target].kill, `${c} ${target}: секунд до смерти`);
  }
});

test('в тысяче ударов прибавка помогает', () => {
  const rich = v => {
      const d = arenaFighter('a');
      return { ...d, v: { ...d.v, ...v } };
    },
    wins = v => fightMany(rich(v), arenaFighter('w'), 200, {}, 7).w[0],
    plain = wins({});
  for (const v of [{ cdf: 400 }, { cdrf: 400 }, { dmrf: 80 }]) assert.ok(wins(v) > plain, `${JSON.stringify(v)}: побед ${wins(v)} против ${plain}`);
});

test('подсказка говорит, что дает каждая, и складывает строки защиты в итог', () => {
  for (const c of CLASS_IDS)
    for (const id of PAIRS) {
      wear(c, id);
      const x = explainStat(id);
      assert.equal(x.gives.length, 2, `${c} ${id}`);
      assert.doesNotMatch(x.notes.join(' ') + x.gives.join(' '), /Пока только число|NaN|undefined/, id);
      for (const total of ['PD', 'MD', 'HP', 'MP']) {
        const { steps } = explainStat(total),
          n = s => Number(s.replace(/\s/g, '').replace(',', '.'));
        same(steps.filter(s => !s.total).reduce((a, s) => a + n(s.text), 0), n(steps.at(-1).text), `${c} ${id} ${total}`);
      }
    }
});
