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
import { ARMOR_TYPES } from '../../src/character/data/armor-types.js';
import { COMPANIONS } from '../../src/character/data/companions.js';
import { assignPass } from '../../src/character/rules/best/assign.js';
import { copyChoice } from '../../src/character/rules/best/choice.js';
import { adviceOf, bestSetOf, singlesOf } from '../../src/character/rules/best/index.js';
import { layouts, richest } from '../../src/character/rules/best/kinds.js';
import { makeModel } from '../../src/character/rules/best/model.js';
import { runNow } from '../../src/character/rules/best/search.js';
import { currentBuild } from '../../src/character/rules/compare.js';
import { recalc } from '../../src/character/totals.js';

const codesOf = html => [...html.matchAll(/data-tip="advice:([^"]+)"/g)].map(m => m[1]);

/* Набор без полного подбора: сразу другие сеты, оружие, броня, спутники и характеристики.
   Карточке важен вид ответа, а не то, что он лучший. Настоящий подбор - в одном случае fullSet */
function quickSet(build) {
  const model = makeModel(build, 'player', 'all'),
    x = copyChoice(model.start),
    types = Object.keys(ARMOR_TYPES);
  x.k = richest(layouts(model))[0]?.k ?? x.k;
  if (model.uniqueWeapon) x.wp = x.wp === 1 ? 2 : 1;
  for (const s in x.ar) x.ar[s] = types[(types.indexOf(x.ar[s]) + 1) % types.length];
  for (const s in x.co) x.co[s] = (x.co[s] + 1) % COMPANIONS[s].length;
  const [choice] = runNow(assignPass(model, x, -Infinity));
  return { model, choice, better: true, ...adviceOf(model, choice) };
}

const SEARCH = {
  one: build => runNow(singlesOf(build, 'player', 'all', 8)),
  set: quickSet,
  fullSet: build => runNow(bestSetOf(build, 'player', 'all')),
};

/* Ответ на экране у героя с такими отличиями от нового */
function show(changes, mode) {
  resetHero(changes);
  recalc();
  best.locked = true;
  const value = SEARCH[mode](currentBuild());
  best.shown = { value };
  return { value, codes: codesOf(mode === 'one' ? onesHtml(value) : setHtml(value)) };
}

test('карточка есть у каждой вещи в обоих режимах, у всех классов и у закрытых вещей', () => {
  for (const cls of ['w', 'a', 'm'])
    for (const [lv, q] of [[50, 7], [30, 4]])
      for (const mode of cls === 'a' && lv === 30 ? ['one', 'set', 'fullSet'] : ['one', 'set']) {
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
