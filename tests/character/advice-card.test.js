/**
 * Карточка вещи из советов «Что надеть лучше»: есть у каждой ячейки и показывает новую вещь, а не надетую.
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resetHero } from '../helpers/hero.js';
import { best } from '../../src/character/features/best-item/panel-state.js';
import { onesHtml } from '../../src/character/features/best-item/rows.js';
import { setHtml } from '../../src/character/features/best-item/set-view.js';
import { adviceTip } from '../../src/character/features/best-item/tip.js';
import { bestSetOf, singlesOf } from '../../src/character/rules/best/index.js';
import { runNow } from '../../src/character/rules/best/search.js';
import { currentBuild } from '../../src/character/rules/compare.js';
import { recalc } from '../../src/character/totals.js';

const codesOf = html => [...html.matchAll(/data-tip="advice:([^"]+)"/g)].map(m => m[1]);

/* Ответ на экране у героя с такими отличиями от нового */
function show(changes, mode) {
  resetHero(changes);
  recalc();
  best.locked = true;
  const value = runNow(mode === 'set' ? bestSetOf(currentBuild(), 'player', 'all') : singlesOf(currentBuild(), 'player', 'all', 8));
  best.shown = { value };
  return { value, codes: codesOf(mode === 'set' ? setHtml(value) : onesHtml(value)) };
}

test('карточка есть у каждой вещи в обоих режимах, у всех классов и у закрытых вещей', () => {
  for (const cls of ['w', 'a', 'm'])
    for (const [lv, q] of [[50, 7], [30, 4]])
      for (const mode of ['one', 'set']) {
        const { codes } = show({ cls, lv, q }, mode);
        assert.ok(codes.length, `${cls} ${lv} ${mode}`);
        for (const code of codes) {
          assert.ok(adviceTip.html(code, false).includes('Закрепить карточку'), code);
          assert.ok(!/undefined|NaN/.test(adviceTip.html(code, true)), code);
        }
      }
});

test('карточка описывает новую вещь и надевает именно ее', () => {
  const { value } = show({ cls: 'w', lv: 50, q: 7 }, 'one');
  value.rows.forEach((x, i) => {
    const html = adviceTip.html(`one:${i}`, true);
    assert.ok(html.includes(x.B.items.find(y => y.s === x.slot).n));
    assert.ok(html.includes(`data-c="bestWear:${i}"`));
    if (x.type === 'p') assert.ok(html.includes('Новая'), 'новая характеристика помечена');
  });
});

test('закрытую вещь надеть нельзя, и карточка говорит, чего не хватает', () => {
  const { value } = show({ cls: 'w', lv: 30, q: 4 }, 'one'),
    i = value.blind.findIndex(x => x.lock),
    html = adviceTip.html(`blind:${i}`, true);
  assert.ok(html.includes(value.blind[i].name) && html.includes(value.blind[i].lock));
  assert.ok(!html.includes('data-c="bestTry'));
});

test('ответа нет или он уже другой: карточка не открывается', () => {
  best.shown = null;
  assert.equal(adviceTip.html('one:0', true), '');
  show({ cls: 'w', lv: 50, q: 7 }, 'one');
  assert.equal(adviceTip.html('one:99', true), '');
});
