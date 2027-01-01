/**
 * Старые сохранения планировщика: слоты прежних версий сводятся к нынешним, вещи не пропадают.
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { withRandom } from '../helpers/temporary.js';
import { SLOTS, SPECIAL_FAMILIES } from '../../src/planner/data/slots.js';
import { kindsOf, makeItem, pickItemType } from '../../src/planner/rules/make-item.js';
import { ITEMS } from '../../src/planner/data/items.js';
import { fixSlots } from '../../src/planner/rules/old-saves.js';
import { itemPower } from '../../src/planner/rules/power.js';
import { freshState, replaceState, state } from '../../src/planner/state.js';

const make = (f, q) => withRandom(2, () => makeItem('dun', 30, q, kindsOf(f)[0]));

beforeEach(() => replaceState({ ...freshState(), bag: [], worn: {} }));

test('26 слотов: 21 обычный и по одному особому каждого вида', () => {
  assert.equal(SLOTS.length, 26);
  assert.deepEqual(SLOTS.slice(21), SPECIAL_FAMILIES);
  for (const f of SPECIAL_FAMILIES) {
    assert.ok(kindsOf(f).length, f + ': нет вида вещи');
    assert.equal(itemPower({ t: kindsOf(f)[0], l: 50, q: 0, src: 'dun' }), 50, f + ': сила обычной вещи');
  }
});

test('из пяти особых слотов остается сильнейшая вещь, остальные уходят в сумку', () => {
  const tal = [3, 8, 1, 5, 2].map(q => make('tal', q)),
    eye = make('eye', 4),
    head = make('head', 6);
  tal.forEach((it, i) => (state.worn['tal' + (i + 1)] = it));
  Object.assign(state.worn, { eye4: eye, head });
  state.bag = Array.from({ length: 30 }, () => make('ring', 1));
  state.gs = 'tal3';
  fixSlots();
  assert.deepEqual(state.worn, { head, tal: tal[1], eye });
  assert.equal(state.bag.length, 34, 'вещи сохраняются, даже если сумка полная');
  for (const i of [0, 2, 3, 4]) assert.ok(state.bag.includes(tal[i]));
  assert.equal(state.gs, 'tal');
  const before = structuredClone(state);
  fixSlots();
  assert.deepEqual(state, before, 'повторный перенос ничего не меняет');
});

test('одна серьга и одно кольцо прежних версий занимают первое место', () => {
  const [ring, ear, ear1] = [make('ring', 3), make('ear', 3), make('ear', 5)];
  state.worn = { ring, ear, ear1 };
  state.gs = 'ring';
  fixSlots();
  assert.deepEqual(state.worn, { ring1: ring, ear1 });
  assert.deepEqual(state.bag, [ear], 'место занято - вещь в сумке');
  assert.equal(state.gs, 'wings');
});

test('спутники и особые предметы падают в данжах и с боссов, но не с мобов и не за квесты', () => {
  withRandom(7, () => {
    const special = src => Array.from({ length: 500 }, () => pickItemType(src)).filter(t => ITEMS[t].k === 3).length;
    for (const src of ['mob', 'quest']) assert.equal(special(src), 0, src);
    for (const src of ['dun', 'hard', 'boss']) assert.ok(special(src) > 0, src);
  });
});
