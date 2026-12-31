/**
 * Подбор вещей против полного перебора: на малом числе свободных слотов ответ должен быть лучшим из возможных.
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resetHero } from '../helpers/hero.js';
import { ARMOR_TYPES } from '../../src/character/data/armor-types.js';
import { makeModel } from '../../src/character/rules/best/model.js';
import { roomFor, usefulIn } from '../../src/character/rules/best/rules.js';
import { findSet, runNow } from '../../src/character/rules/best/search.js';
import { currentBuild } from '../../src/character/rules/compare.js';

/* tidy оставляет надетое, если замена дает меньше этой доли; правок в одном ответе немного */
const TOLERANCE = 1e-4;

const modelFor = (hero, target, goal, open) => {
  resetHero(hero);
  return makeModel(currentBuild(), target, goal, { open });
};

/* Все наборы по n характеристик слота, лучшие для оценки */
function subsets(list, n, from = 0) {
  if (!n) return [[]];
  return list.slice(from).flatMap((id, i) => subsets(list, n - 1, from + i + 1).map(rest => [id, ...rest]));
}

/* Все варианты слота: тип брони, вид спутника и характеристики на работающих местах */
function variants(model, x, s) {
  const bodies = x.ar[s]
    ? Object.keys(ARMOR_TYPES).map(t => ({ ...x, ar: { ...x.ar, [s]: t } }))
    : s in x.co
      ? [0, 1, 2, 3, 4].map(i => ({ ...x, co: { ...x.co, [s]: i } }))
      : [x];
  return bodies.flatMap(y => {
    const on = model.active(s, y),
      free = y.p[s].map((_, i) => i).filter(i => !on.includes(i));
    return subsets(usefulIn(model, s), on.length).flatMap(ids => {
      const p = [];
      on.forEach((i, k) => (p[i] = ids[k]));
      const rest = y.p[s].filter(id => !ids.includes(id));
      for (const i of free) p[i] = rest.shift();
      const z = { ...y, p: { ...y.p, [s]: p } };
      return ids.every(id => roomFor(x, s, id)) && model.active(s, z).every((i, k) => i === on[k]) ? [z] : [];
    });
  });
}

function bruteForce(model, slots, x = model.start) {
  if (!slots.length) return model.total(x);
  const [s, ...rest] = slots;
  return variants(model, x, s).reduce((a, y) => Math.max(a, bruteForce(model, rest, y)), -Infinity);
}

for (const [hero, target, goal, open] of [
  [{ cls: 'w', q: 7, qs: { head: 4 } }, 'player', 'all', ['head']],
  [{ cls: 'a', q: 5, qs: { shoulders: 2, ring1: 2 } }, 'boss', 'dps', ['shoulders', 'ring1']],
  [{ cls: 'm', lv: 10, q: 5, qs: { pet: 3, neck: 2 } }, 'mob', 'ehp', ['pet', 'neck']],
])
  test(`вещи и характеристики: ${hero.cls}, ${open.join(' и ')}, ${goal}`, () => {
    const model = modelFor(hero, target, goal, open),
      found = model.total(runNow(findSet(model))),
      exact = bruteForce(model, open);
    assert.ok(found > exact - TOLERANCE, `найдено ${found}, перебор ${exact}`);
  });

test('раскладка сетов и оружие: ни одна другая не лучше найденной', () => {
  const model = modelFor({ cls: 'w', q: 7, qs: { shoulders: 5, legs: 5 } }, 'boss', 'all'),
    x = runNow(findSet(model)),
    top = model.total(x);
  const visit = (i, k) => {
    if (i === model.setSlots.length) {
      for (const wp of [-1, 0, 1, 2, 3, 4]) {
        const v = model.total({ ...x, k, wp });
        assert.ok(v < top + TOLERANCE, `лучше: ${JSON.stringify({ k, wp })} на ${v - top}`);
      }
      return;
    }
    for (const kind of ['0', '1', '2', 'b', 'n']) visit(i + 1, { ...k, [model.setSlots[i]]: kind });
  };
  visit(0, x.k);
});
