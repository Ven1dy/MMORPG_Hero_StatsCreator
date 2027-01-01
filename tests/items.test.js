/**
 * Вещь на экране: ячейка и карточка при наведении одинаковы на вкладке «Герой» и в планировщике.
 */
import './helpers/browser.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { resetHero } from './helpers/hero.js';
import { withRandom } from './helpers/temporary.js';
import { bossCell, bossTip } from '../src/character/features/boss-items/tip.js';
import { BOSS_ITEMS } from '../src/character/data/boss-items.js';
import { recalc, totals } from '../src/character/totals.js';
import { slotCell } from '../src/character/ui/slot-cell.js';
import { openTab } from '../src/core/tabs.js';
import { lootTip } from '../src/planner/features/simulator/item-facts.js';
import { findItem } from '../src/planner/rules/equip.js';
import { kindsOf, makeItem } from '../src/planner/rules/make-item.js';
import { firstToUpgrade, upgradeItem } from '../src/planner/rules/upgrade.js';
import { freshState, replaceState, state } from '../src/planner/state.js';
import { lootCell } from '../src/planner/ui/item-cell.js';

/* Сумка с тремя вещами разного качества и герой 50 уровня */
const make = (f, q) => withRandom(2, () => makeItem('dun', 30, q, kindsOf(f)[0]));

beforeEach(() => {
  replaceState({ ...freshState(), bag: [make('tal', 10), make('eye', 4), make('tal', 0)], worn: {} });
  resetHero();
  recalc();
});

/* Из чего состоит ячейка: имена частей без рисунка, качества и самой вещи */
const shape = html => [...html.matchAll(/<(\w+)|class="(\w+)|data-(frame|tip)/g)].map(m => m[1] || m[2] || m[3]);

test('ячейка надетой вещи, вещи планировщика и вещи с боссов собрана одинаково', () => {
  const hero = slotCell(totals.items[0].s, { tag: 'span' }),
    loot = lootCell(state.bag[0], { tag: 'span' });
  assert.deepEqual(shape(hero), shape(loot));
  assert.deepEqual(shape(bossCell('w', Object.keys(BOSS_ITEMS.w)[0])), shape(loot));
});

test('у каждой вещи планировщика есть карточка с названием и уровнем', () => {
  for (const it of state.bag) {
    const html = lootTip.html(String(it.id));
    assert.ok(html.includes(it.n) && html.includes(`Уровень ${it.l}`), it.n);
  }
});

test('у каждой вещи с боссов есть карточка с ее эффектом', () => {
  for (const c in BOSS_ITEMS) for (const s in BOSS_ITEMS[c]) assert.ok(bossTip.html(`${c}:${s}`).includes(BOSS_ITEMS[c][s][2]), `${c}:${s}`);
});

test('мастер берет выбранную вещь, а без выбора предлагает ту, что еще можно улучшить', () => {
  state.sel = state.bag[0].id;
  assert.equal(upgradeItem(), findItem(state.bag[0].id));
  assert.equal(firstToUpgrade(), state.bag[1]);
});

test('ссылка на карту баланса открывает арену', () => {
  const before = location.hash;
  location.hash = '#balance-map';
  assert.equal(openTab(), 'duel');
  location.hash = before;
});
