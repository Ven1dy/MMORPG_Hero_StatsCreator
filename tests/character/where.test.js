/**
 * «Где взять»: у каждой вещи героя есть источник, имморталка ведет к своему боссу, закрытое качество называет уровень.
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resetHero } from '../helpers/hero.js';
import { BOSS_ITEMS } from '../../src/character/data/boss-items.js';
import { ENDGAME_QUALITY } from '../../src/character/data/game.js';
import { KIND_SOURCES } from '../../src/character/data/item-sources.js';
import { SET_SLOTS } from '../../src/character/data/slots.js';
import { kindOf, kitSources, whereToGet } from '../../src/character/rules/where.js';
import { setKinds } from '../../src/character/state.js';
import { recalc, totals } from '../../src/character/totals.js';
import { kitHtml, whereHtml } from '../../src/character/ui/where.js';
import { BOSSES } from '../../src/planner/data/bosses.js';

/* Вещи героя, у которого во всех слотах сета лежит kind */
function itemsOf(cls, lv, q, kind = '0') {
  const hero = resetHero({ cls, lv, q });
  hero.by[cls].k = setKinds({}, kind);
  recalc();
  return totals.items;
}

const names = it => whereToGet(it).map(x => x.name);

test('у каждой вещи любого уровня и качества есть источник, текст без испорченных мест', () => {
  for (const cls of ['w', 'a', 'm'])
    for (const kind of ['0', 'b', 'n'])
      for (const lv of [1, 9, 10, 28, 49, 50])
        for (let q = 0; q <= 10; q++) {
          const items = itemsOf(cls, lv, q, kind);
          for (const it of items) {
            const ways = whereToGet(it);
            /* спутники начинаются с Uncommon */
            assert.equal(ways.length > 0, kindOf(it) !== 'companion' || q > 1, `${it.n}, ${lv} ур., качество ${q}`);
            for (const x of ways) assert.ok(x.open || x.from > lv);
            assert.doesNotMatch(whereHtml(it), /undefined|NaN|null/);
          }
          assert.equal(kitSources(items).reduce((a, x) => a + x.items.length, 0), items.length);
          assert.doesNotMatch(kitHtml(items), /undefined|NaN|null/);
        }
});

test('имморталка падает только со своего босса, и такой босс есть', () => {
  for (const cls of ['w', 'a', 'm'])
    for (const it of itemsOf(cls, 50, 10, 'b').filter(x => SET_SLOTS.includes(x.s))) {
      assert.deepEqual(names(it), [BOSS_ITEMS[cls][it.s][1]]);
      assert.ok(BOSSES.some(b => b.n === names(it)[0]));
    }
});

test('сеты и уникальное оружие добываются с любого качества, с которого работают', () => {
  for (let q = ENDGAME_QUALITY; q <= 10; q++) {
    const items = itemsOf('m', 50, q),
      find = s => whereToGet(items.find(x => x.s === s));
    for (const [slot, kind] of [['head', 'set'], ['weapon', 'weapon']]) {
      assert.deepEqual(find(slot).map(x => x.id), KIND_SOURCES[kind]);
      assert.ok(find(slot).every(x => x.open));
    }
  }
});

test('закрытое качество называет уровень, обычная вещь - все открытые источники', () => {
  const at = (lv, q) => whereToGet(itemsOf('w', lv, q, 'n').find(x => x.s === 'belt'));
  assert.deepEqual(at(28, 6).map(x => [x.id, x.from]), [['craft', 30], ['dun', 40], ['hard', 50], ['boss', 50]]);
  assert.deepEqual(at(50, 6).map(x => x.id).sort(), ['boss', 'craft', 'dun', 'hard']);
  assert.match(whereHtml(itemsOf('w', 28, 6, 'n').find(x => x.s === 'belt')), /на 28 уровне пока нигде/);
});
