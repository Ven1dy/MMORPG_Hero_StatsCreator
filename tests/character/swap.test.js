/**
 * Список замен в карточке вещи: есть у каждого слота, только вещи своего класса, выбор надевает показанную вещь.
 */
import '../helpers/browser.js';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resetHero } from '../helpers/hero.js';
import { actions } from '../../src/character/actions.js';
import { BOSS_ITEMS } from '../../src/character/data/boss-items.js';
import { WEAPONS } from '../../src/character/data/weapons.js';
import { swapNeeds, swapsFor } from '../../src/character/rules/swap.js';
import { hero, slotsFor } from '../../src/character/state.js';
import { recalc, totals } from '../../src/character/totals.js';

const wornAt = s => (recalc(), totals.items.find(x => x.s === s));
const listAt = s => swapsFor(wornAt(s), hero.by[hero.cls]);

/* Надетая вещь без прочности: она от замены не зависит */
const look = ({ n, pow, q, l, sx, set, imm }) => ({ n, pow, q, l, sx, set, imm });

for (const cls of ['w', 'a', 'm'])
  for (const [lv, q] of [[50, 10], [20, 3]])
    test(`${cls}, уровень ${lv}, качество ${q}: в любом слоте выбор дает ту вещь, что была в списке`, () => {
      resetHero({ cls, lv, q });
      for (const s of slotsFor(cls)) {
        const n = listAt(s).length;
        assert.ok(n > 1, `${s}: менять не на что`);
        for (let i = 0; i < n; i++) {
          resetHero({ cls, lv, q });
          const x = listAt(s)[i];
          actions.swapTo(...x.act.split(':'));
          assert.deepEqual(look(wornAt(s)), look(x.it), `${s}: ${x.name}`);
          assert.ok(listAt(s)[i].on, `${s}: ${x.name} не отмечена`);
        }
      }
    });

test('в списке вещи только своего класса', () => {
  for (const cls of ['w', 'a', 'm']) {
    resetHero({ cls });
    assert.deepEqual(listAt('weapon').slice(0, -1).map(x => x.name), WEAPONS[cls].map(x => x[0]));
    assert.equal(listAt('head')[3].name, BOSS_ITEMS[cls].head[0]);
  }
});

test('надета ровно одна вещь списка, вторая такая же серьга запрещена', () => {
  resetHero({ cls: 'm', q: 10 });
  for (const s of slotsFor('m')) assert.equal(listAt(s).filter(x => x.on).length, 1, s);
  actions.swapTo('sx', 'ear1', 'echo');
  assert.ok(listAt('ear2').find(x => x.act === 'sx:ear2:echo').why);
});

test('список не меняет героя, предупреждает о закрытых вещах', () => {
  resetHero({ cls: 'w', lv: 20, q: 3 });
  const before = JSON.stringify(hero);
  assert.equal(swapNeeds(wornAt('head')), 'named');
  assert.equal(swapNeeds(wornAt('belt')), 'special');
  assert.equal(swapNeeds(wornAt('pet')), '');
  slotsFor('w').forEach(listAt);
  assert.equal(JSON.stringify(hero), before);
});
