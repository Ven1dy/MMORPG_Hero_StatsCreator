/**
 * Сравнение бойцов арены: показаны все характеристики и слоты, отмечено большее число, предел соблюден.
 */
import { resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { SECONDARY, isPlanned } from '../../src/character/data/secondary.js';
import { slotsFor } from '../../src/character/state.js';
import { fighterItemImage, gearHtml } from '../../src/duel/features/versus/gear-view.js';
import { statsHtml } from '../../src/duel/features/versus/stats-view.js';
import { buildFighter } from '../../src/duel/rules/fighter.js';
import { itemLines, versusGear, versusStats } from '../../src/duel/rules/versus.js';

const make = (c, q = 7, l = 50, more = {}) => buildFighter({ c, race: 0, kd: '0', wp: 0, ...more }, l, q).R;
const rowsOf = (A, B) => versusStats(A, B).flatMap(g => g.rows);

beforeEach(() => resetHero());

test('в окне есть все характеристики, каждая один раз', () => {
  const ids = rowsOf(make('w'), make('m')).map(x => x.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of [...Object.keys(SECONDARY).filter(id => !isPlanned(id)), 'str', 'agi', 'int', 'vit', 'spi', 'HP', 'MP', 'ATK', 'PD', 'MD', 'DPS'])
    assert.ok(ids.includes(id), id);
});

test('слева числа левого бойца, справа правого, отмечен больший', () => {
  const A = make('w'),
    B = make('m'),
    hp = rowsOf(A, B).find(x => x.id === 'HP');
  assert.deepEqual(hp.sides.map(x => x.value), [A.hp, B.hp]);
  assert.equal(hp.best, A.hp > B.hp ? 0 : 1);
  assert.equal(rowsOf(B, A).find(x => x.id === 'HP').best, 1 - hp.best);
});

test('одинаковые бойцы равны во всем', () => {
  const A = make('a'),
    B = make('a');
  assert.ok(rowsOf(A, B).every(x => x.best === -1 && !x.gap));
  assert.ok(versusGear(A, B).every(x => x.best === -1 && x.sides.every(s => s.lines.every(l => !l.more))));
});

test('сверх предела характеристика не считается лучшей', () => {
  const A = make('w'),
    B = make('w');
  A.v.cdr = 70;
  B.v.cdr = 50;
  const x = rowsOf(A, B).find(r => r.id === 'cdr');
  assert.equal(x.best, -1);
  assert.match(x.sides[0].note, /предел 50%/);
  assert.equal(x.sides[1].note, '');
});

test('вещи: все слоты обоих, щита у мага нет, выше качество - сильнее вещь', () => {
  const list = versusGear(make('w', 9), make('m', 7));
  assert.deepEqual(list.map(x => x.slot).sort(), slotsFor('w').sort());
  assert.equal(list.find(x => x.slot === 'off').sides[1], null);
  assert.equal(list.find(x => x.slot === 'chest').best, 0);
});

test('строки вещи складываются без повторов и без потерь', () => {
  for (const it of make('a').items) {
    const lines = itemLines(it),
      sum = list => list.reduce((a, b) => a + b, 0);
    assert.equal(new Set(lines.map(x => x.id)).size, lines.length, it.s);
    const all = sum([...it.base.map(x => x[2]), ...Object.values(it.a), ...it.sec.map(x => x[1])]);
    assert.ok(Math.abs(sum(lines.map(x => x.value)) - all) < 1e-6, it.s);
  }
});

test('разметка собирается для любых пар, уровней и качеств', () => {
  const names = ['Левый', 'Правый'];
  for (const c of ['w', 'a', 'm'])
    for (const [q, l] of [[0, 1], [5, 30], [10, 50]])
      for (const kd of ['n', 'b', '2']) {
        const fs = [{ c, race: 1, kd, wp: -1 }, { c: 'm', race: 0, kd: '0', wp: 1 }],
          [A, B] = fs.map(f => buildFighter(f, l, q).R);
        for (const html of [statsHtml(A, B, names), gearHtml(A, B, names, fs)])
          assert.doesNotMatch(html, /undefined|NaN|\[object/, `${c} ${q} ${l} ${kd}`);
      }
});

test('рисунок спутника и оружия - бойца, а не героя', () => {
  const hero = resetHero();
  hero.by.w.co.wings = 0;
  hero.by.w.wp = 1;
  const R = make('w'),
    at = s => fighterItemImage(R.items.find(x => x.s === s), { c: 'w', wp: 0 });
  assert.match(at('wings'), /wings4-7/);
  assert.match(at('weapon'), /weapon-w0/);
});
