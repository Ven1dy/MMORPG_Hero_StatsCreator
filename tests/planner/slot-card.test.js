/**
 * Слоты героя в разделе «Персонаж и лут»: карточка пустого слота, вещь из сумки и примерка встают в выбранный слот.
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { withRandom } from '../helpers/temporary.js';
import { simulatorActions } from '../../src/planner/features/simulator/actions.js';
import { slotActions } from '../../src/planner/features/simulator/slot-actions.js';
import { chosenSlot, slotCard } from '../../src/planner/features/simulator/slot-card.js';
import { ITEMS } from '../../src/planner/data/items.js';
import { SLOTS, slotFamily, slotName } from '../../src/planner/data/slots.js';
import { kindsOf, makeItem } from '../../src/planner/rules/make-item.js';
import { freshState, replaceState, state } from '../../src/planner/state.js';

const make = f => withRandom(2, () => makeItem('dun', 30, 4, kindsOf(f)[0]));

beforeEach(() => replaceState({ ...freshState(), bag: [], worn: {} }));

test('в новой игре и после продажи вещи слот не выбран', () => {
  assert.equal(chosenSlot(), null);
  const ring = make('ring');
  state.bag = [ring];
  slotActions.gs('ring1');
  simulatorActions.it(ring.id);
  assert.equal(chosenSlot(), null, 'выбрана вещь, а не слот');
  simulatorActions.sell();
  assert.equal(chosenSlot(), null);
});

test('карточка есть у каждого из 26 слотов и показывает только подходящие вещи сумки', () => {
  const [ring, head] = [make('ring'), make('head')];
  state.bag = [ring, head];
  for (const k of SLOTS) assert.ok(slotCard(k, true).includes(slotName(k)), k);
  assert.match(slotCard('ring2', true), new RegExp(`data-gw="${ring.id}"`));
  assert.doesNotMatch(slotCard('ring2', true), new RegExp(`data-gw="${head.id}"`));
});

test('вещь из сумки встает именно в выбранный слот', () => {
  const ring = make('ring');
  state.bag = [ring];
  slotActions.gs('ring2');
  slotActions.gw(String(ring.id));
  assert.deepEqual(state.worn, { ring2: ring });
  assert.deepEqual([state.bag, state.sel, chosenSlot()], [[], ring.id, null]);
});

test('примерка дает вещь нужного вида в любой слот', () => {
  for (const k of SLOTS) {
    replaceState({ ...freshState(), bag: [], worn: {} });
    slotActions.gs(k);
    slotActions.gtry();
    assert.equal(ITEMS[state.worn[k].t].s, slotFamily(k), k);
    assert.equal(state.sel, state.worn[k].id, k);
  }
});

test('сумка полная и снятое некуда деть: слот остается выбранным', () => {
  const sword = make('weapon'),
    big = { ...sword, id: 999, t: ITEMS.findIndex(x => x.s === 'weapon' && x.h2) };
  state.worn = { weapon: big };
  state.bag = Array.from({ length: 30 }, () => make('head'));
  slotActions.gs('off');
  slotActions.gtry();
  assert.deepEqual([state.worn.weapon, state.worn.off, chosenSlot()], [big, undefined, 'off']);
});
