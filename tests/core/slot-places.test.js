/**
 * Места слотов вокруг героя: каждый слот стоит ровно один раз, порядок один для «Героя» и планировщика.
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SLOTS as HERO_SLOTS } from '../../src/character/data/slots.js';
import { SLOT_PLACES, byPlace } from '../../src/core/slot-places.js';
import { SLOTS, SPECIAL_FAMILIES, slotFamily } from '../../src/planner/data/slots.js';

const placed = Object.values(SLOT_PLACES).flat();

test('у каждого слота героя и планировщика одно место', () => {
  assert.deepEqual([...placed].sort(), HERO_SLOTS.map(x => x[0]).sort());
  assert.deepEqual([...placed].sort(), SLOTS.filter(k => !SPECIAL_FAMILIES.includes(slotFamily(k))).sort());
});

test('с каждой стороны по семь слотов', () => {
  for (const list of Object.values(SLOT_PLACES)) assert.equal(list.length, 7);
});

test('byPlace ставит слоты в порядке мест и не меняет исходный список', () => {
  const list = ['weapon', 'mount', 'head'];
  assert.deepEqual(byPlace(list), ['head', 'weapon', 'mount']);
  assert.deepEqual(byPlace([{ s: 'neck' }, { s: 'feet' }], x => x.s).map(x => x.s), ['feet', 'neck']);
  assert.deepEqual(list, ['weapon', 'mount', 'head']);
});
