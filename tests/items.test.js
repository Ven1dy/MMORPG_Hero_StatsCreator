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
import { pinTarget } from '../src/items/tip-pin.js';
import { tipViews } from '../src/items/tip-show.js';
import { openTab } from '../src/core/tabs.js';
import { gapTip, lootTip } from '../src/planner/features/simulator/item-card.js';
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

test('щелчок по любой вещи закрепляет карточку, по строке с характеристикой - нет', () => {
  Object.assign(tipViews, { loot: lootTip, gap: gapTip, boss: bossTip, stat: { layer: 'stat' } });
  const click = (tip, detail = 1) => {
    const el = { dataset: { tip }, parentElement: { closest: () => ({ id: 'bag' }) } };
    el.closest = () => el;
    return pinTarget({ target: el, detail });
  };
  for (const key of ['loot:1', 'gap:ring1']) assert.deepEqual(click(key), { key, home: 'bag', keyboard: false, solo: false });
  assert.ok(click('boss:w:head').solo, 'ячейка внутри кнопки «надеть» только открывает карточку');
  assert.ok(click('loot:1', 0).keyboard);
  assert.equal(click('stat:hp'), null);
  assert.equal(pinTarget({ target: { closest: () => null } }), null);
});

test('кнопки появляются только в закрепленной карточке', () => {
  const id = String(state.bag[0].id),
    seen = lootTip.html(id, false),
    pinned = lootTip.html(id, true);
  for (const x of ['data-wear', 'data-sell', 'data-toup', 'data-salv', 'data-tip-close']) {
    assert.ok(pinned.includes(x), x);
    assert.ok(!seen.includes(x), x);
  }
  assert.ok(seen.includes('Закрепить карточку') && !pinned.includes('Закрепить карточку'));
});

test('вместо карточки занятого слота открывается карточка вещи, которую в него надели', () => {
  assert.ok(!gapTip.next('head'));
  state.worn.head = state.bag[1];
  assert.equal(gapTip.next('head'), `loot:${state.bag[1].id}`);
});
