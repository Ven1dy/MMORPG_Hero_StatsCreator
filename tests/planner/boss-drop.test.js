/**
 * Добыча с мирового босса в симуляторе: имморталки только этого босса, уникальное оружие любое, вещь остается собой после мастера и сохранения.
 */
import { resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { BOSS_ITEMS } from '../../src/character/data/boss-items.js';
import { plannerModel } from '../../src/item3d/match.js';
import { BOSSES, UNIQUE_CHANCE, UNIQUE_POWER } from '../../src/planner/data/bosses.js';
import { ITEMS } from '../../src/planner/data/items.js';
import { itemFacts } from '../../src/planner/features/simulator/item-facts.js';
import { LOOT, runLoot } from '../../src/planner/features/simulator/loot.js';
import { bossCodes, makeUnique, rollBossItem } from '../../src/planner/rules/boss-drop.js';
import { placeItem, wearItem } from '../../src/planner/rules/equip.js';
import { itemPower, uniqueBonus } from '../../src/planner/rules/power.js';
import { uniqueOf } from '../../src/planner/rules/unique.js';
import { itemAt } from '../../src/planner/rules/upgrade.js';
import { freshState, replaceState, state } from '../../src/planner/state.js';
import { lootCell } from '../../src/planner/ui/item-cell.js';

beforeEach(() => {
  resetHero();
  replaceState(freshState());
});

const allCodes = name => Object.values(bossCodes(name)).flat();

test('каждая именная вещь босса ложится в свой слот, у нее есть ячейка, карточка и модель', () => {
  const armor = BOSSES.flatMap(b => bossCodes(b.n).armor);
  assert.equal(new Set(armor).size, 21);
  for (const b of BOSSES) {
    assert.equal(bossCodes(b.n).weapon.length, 15);
    for (const u of allCodes(b.n)) {
      const it = makeUnique(u, 7),
        x = uniqueOf(it);
      assert.equal(it.n, x.name);
      assert.equal(placeItem(it).k, x.slot);
      assert.ok(itemPower(it) > 0);
      if (x.boss) assert.equal(x.boss, b.n);
      const html = itemFacts(it, true) + lootCell(it);
      assert.ok(html.includes(x.name) && html.includes(x.text), u);
      assert.doesNotMatch(html, /undefined|NaN|null/);
      assert.equal(plannerModel(it, ITEMS[it.t]).name, x.name);
    }
  }
});

test('шансы именных вещей те, что в данных, чужих имморталок нет', () => {
  const N = 20000;
  for (const b of BOSSES) {
    const seen = { armor: 0, weapon: 0 },
      codes = new Set(allCodes(b.n));
    for (let i = 0; i < N; i++) {
      const it = rollBossItem(b.n);
      assert.ok(it.q >= 6 && it.l === 50 && it.src === 'boss');
      if (!it.u) continue;
      assert.ok(codes.has(it.u), `${b.n}: ${it.n}`);
      seen[uniqueOf(it).boss ? 'armor' : 'weapon']++;
    }
    for (const k in seen) assert.ok(Math.abs((seen[k] / N) * 100 - UNIQUE_CHANCE[k]) < 2, `${b.n}, ${k}: ${seen[k]}`);
  }
});

test('выбранный босс решает, что упадет; из других источников именного нет', () => {
  state.src = 'boss';
  state.foe = BOSSES.findIndex(b => b.n === 'Дракон');
  for (let i = 0; i < 40; i++) {
    state.bag = [];
    runLoot(10);
    for (const it of state.bag) if (uniqueOf(it)?.boss) assert.equal(uniqueOf(it).boss, 'Дракон');
  }
  for (const id of ['quest', 'dun', 'hard']) for (let i = 0; i < 300; i++) assert.equal(LOOT[id]().u, undefined);
});

test('у мастера и после сохранения именная вещь остается собой', () => {
  const it = makeUnique('w:head', 6);
  for (const q of [3, 6, 10]) {
    const x = itemAt(it, q);
    assert.deepEqual([x.n, x.u, x.q], [BOSS_ITEMS.w.head[0], 'w:head', q]);
  }
  assert.deepEqual(uniqueOf(JSON.parse(JSON.stringify(it))), uniqueOf(it));
  assert.equal(uniqueOf({ u: 'w:нет' }), null);
  assert.equal(uniqueOf({ u: 'm:weapon:99' }), null);
});

test('уникальный эффект прибавляет силу, и вещь с ним лучше такой же обычной', () => {
  for (const u of ['w:head', 'a:weapon:1', 'm:weapon:2'])
    for (const q of [6, 10]) {
      const it = { ...makeUnique(u, q), r: 1, p: [] },
        plain = { ...it, id: it.id + 1e6, u: undefined };
      assert.equal(itemPower(it), Math.round(itemPower(plain) * (1 + UNIQUE_POWER / 100)), `${u}, ${q}`);
      assert.ok(itemFacts(it, true).includes(`+${UNIQUE_POWER}%`));
      state.worn = {};
      wearItem(plain);
      assert.match(itemFacts(it, true), new RegExp(`\\+${itemPower(it) - itemPower(plain)}\\b`));
    }
});

test('ниже Legendary эффект не работает и силы не дает', () => {
  const it = makeUnique('w:head', 6);
  assert.equal(uniqueBonus(itemAt(it, 5)), 0);
  assert.equal(uniqueBonus(itemAt(it, 7)), UNIQUE_POWER);
  assert.equal(uniqueBonus({ ...it, u: undefined }), 0);
  assert.equal(uniqueBonus({ ...it, u: 'w:нет' }), 0);
});
