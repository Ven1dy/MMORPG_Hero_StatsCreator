/**
 * Польза характеристик: пределы, рост, согласие оценки с полным расчетом героя.
 */
import { heroAt, resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import { CAPS, capped } from '../../src/character/data/caps.js';
import { CLASSES, CLASS_IDS } from '../../src/character/data/classes.js';
import { GAME } from '../../src/character/data/game.js';
import { SECONDARY } from '../../src/character/data/secondary.js';
import { TARGETS, damageFrom, damageTo, foeFor } from '../../src/character/rules/worth-fight.js';
import { atLimit, gainOf, power, withMore } from '../../src/character/rules/worth.js';

const EPS = 1e-9;
const near = (a, b, text) => assert.ok(Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), `${text}: ${a} вместо ${b}`);
const heroes = {};
before(() => {
  resetHero();
  for (const c of CLASS_IDS) heroes[c] = heroAt(c);
});

/* Герой с заданными доп. характеристиками */
const having = (R, v) => ({ ...R, v: { ...R.v, ...v } });

test('пределы: число режется, сверх предела прибавка бесполезна', () => {
  for (const id in CAPS) {
    assert.ok(id in SECONDARY, id);
    assert.equal(capped(id, CAPS[id] - 1), CAPS[id] - 1);
    assert.equal(capped(id, CAPS[id] + 50), CAPS[id]);
    for (const c of CLASS_IDS) {
      const R = having(heroes[c], { [id]: CAPS[id] });
      assert.ok(atLimit(R, id, 'mob'), id);
      for (const target in TARGETS) near(gainOf(R, id, 20, target).all, 0, `${c}, ${id} сверх предела, ${target}`);
    }
  }
  assert.equal(capped('ms', 900), 900);
});

test('в пределах прибавка не вредит выживанию и итогу', () => {
  /* У мага в сборке по умолчанию перезарядка и второе дыхание дают около нуля: метеорит почти равен обычным шарам */
  const NEAR_ZERO = 0.01;
  for (const c of CLASS_IDS)
    for (const target in TARGETS)
      for (const id in SECONDARY) {
        const g = gainOf(heroes[c], id, SECONDARY[id][1], target);
        for (const k of ['ehp', 'all']) assert.ok(g[k] >= -NEAR_ZERO, `${c}, ${target}, ${id}: ${k} ${g[k]}`);
      }
});

test('урон и здоровье дают прирост каждому классу против каждой цели', () => {
  for (const c of CLASS_IDS)
    for (const target in TARGETS) {
      assert.ok(gainOf(heroes[c], CLASSES[c].main, 50, target).dps > 0.5);
      assert.ok(gainOf(heroes[c], 'vit', 50, target).ehp > 0.5);
      assert.ok(gainOf(heroes[c], 'spi', 50, target).ehp > 0.1, 'дух полезен каждому классу');
      near(gainOf(heroes[c], 'luck', 50, target).all, 0, 'удача в бою не нужна');
    }
});

test('защита цели и героя, равная K, пропускает половину урона', () => {
  for (const c of CLASS_IDS) {
    const R = having(heroes[c], { pen: 0, mpen: 0, gd: 0 }),
      foe = foeFor(R, 'mob'),
      out = def => damageTo(R, { ...foe, pd: def, md: def })[0],
      taken = def => damageFrom({ ...R, pd: def, md: def }, foe)[1];
    near(out(foe.K), out(0) / 2, `${c} бьет`);
    near(taken(foe.K), taken(0) / 2, `${c} получает`);
  }
});

test('цель подобрана: монстр и босс убивают героя без лечения за свое время', () => {
  for (const c of CLASS_IDS)
    for (const target of ['mob', 'boss']) {
      const foe = foeFor(heroes[c], target);
      near(heroes[c].hp / damageFrom(heroes[c], foe)[1], TARGETS[target].kill, `${c}, ${target}`);
    }
});

test('withMore совпадает с полным расчетом при прибавке характеристики', () => {
  for (const c of CLASS_IDS) {
    const R = heroes[c],
      hpShare = 1 + R.sum('hp') / 100;
    near(withMore(R, 'vit', 10).hp, R.hp + 100 * hpShare, 'живучесть');
    near(withMore(R, 'vit', 10).pd, R.pd + (10 * GAME.VPD * CLASSES[c].k.def) / 100, 'физическая защита от живучести');
    near(withMore(R, 'spi', 10).md, R.md + (10 * GAME.SMD * CLASSES[c].k.def) / 100, 'магическая защита от духа');
    near(withMore(R, 'hpf', 100).hp, R.hp + 100 * hpShare, 'здоровье');
    near(withMore(R, 'dmf', 10).atk, R.atk + (10 * (1 + R.sum('dmg') / 100) * CLASSES[c].k.dmg) / 100, 'урон');
    near(withMore(R, 'cr', 7).v.cr, R.v.cr + 7, 'шанс крита');
    assert.equal(R.v.cr, heroAt(c).v.cr, 'исходный герой не изменился');
  }
});

test('лечение и отражение видны в оценке', () => {
  for (const c of CLASS_IDS) {
    const R = heroes[c],
      base = power(R, 'mob');
    assert.ok(power(having(R, { ls: R.v.ls + 5 }), 'mob').ehp > base.ehp + EPS);
    assert.ok(power(having(R, { thr: R.v.thr + 10 }), 'mob').dps > base.dps + EPS);
  }
});
