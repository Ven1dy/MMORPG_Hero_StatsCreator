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

test('16 слотов: слева доспех, справа плащ, пояс и оружие, снизу бижутерия', () => {
  assert.deepEqual(Object.values(SLOT_PLACES).map(x => x.length), [7, 4, 5]);
  for (const s of ['back', 'wings', 'spirit', 'pet', 'mount']) assert.ok(!placed.includes(s), s);
});

test('byPlace ставит слоты в порядке мест и не меняет исходный список', () => {
  const list = ['weapon', 'ring2', 'head'];
  assert.deepEqual(byPlace(list), ['head', 'weapon', 'ring2']);
  assert.deepEqual(byPlace([{ s: 'neck' }, { s: 'feet' }], x => x.s).map(x => x.s), ['feet', 'neck']);
  assert.deepEqual(list, ['weapon', 'ring2', 'head']);
});
