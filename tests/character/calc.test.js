/**
 * Расчет героя: источники складываются в итог, защита, рост с уровнем и качеством, смерти, сеты, ручки баланса.
 */
import { heroAt, resetHero } from '../helpers/hero.js';
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { withValue } from '../helpers/temporary.js';
import { CLASSES, CLASS_IDS } from '../../src/character/data/classes.js';
import { GAME } from '../../src/character/data/game.js';
import { SETS } from '../../src/character/data/sets.js';
import { SET_SLOTS } from '../../src/character/data/slots.js';
import { calcHero, halfDamageDefense } from '../../src/character/rules/calc.js';
import { calcBuild, currentBuild, tryChange } from '../../src/character/rules/compare.js';
import { hero } from '../../src/character/state.js';

const near = (a, b, text) => assert.ok(Math.abs(a - b) < 1e-6, `${text}: ${a} вместо ${b}`);
const MAIN = ['atk', 'hp', 'mp', 'pd', 'md', 'pow'];

beforeEach(() => resetHero());

test('источники складываются в итог', () => {
  for (const c of CLASS_IDS)
    for (const [l, q] of [[1, 0], [23, 3], [50, 7], [50, 10]]) {
      const R = heroAt(c, l, q),
        X = CLASSES[c];
      for (const k in R.t) assert.equal(R.t[k], (R.lv[k] || 0) + R.items.reduce((a, x) => a + (x.a[k] || 0), 0), k);
      for (const id in R.src) near(R.sum(id), R.src[id].reduce((a, x) => a + x[1], 0), id);
      assert.equal(R.pow, R.items.reduce((a, x) => a + x.pow, 0));
      assert.equal(R.atk, Math.round(((R.t[X.main] + R.sum('atk') + R.sum('dmf')) * (1 + R.sum('dmg') / 100) * X.k.dmg) / 100));
      assert.equal(R.hp, Math.round((R.t.vit * 10 + R.sum('hpf')) * (1 + R.sum('hp') / 100)));
      assert.equal(R.mp, Math.round((R.t.spi * 10 + R.sum('mpf')) * (1 + R.sum('mpp') / 100)));
      assert.equal(R.pd, Math.round((R.sum('pd') + R.sum('pdf') + R.t.vit * GAME.VPD) * (1 + R.sum('pdp') / 100)));
      assert.equal(R.md, Math.round((R.sum('md') + R.sum('mdf') + R.t.spi * GAME.SMD) * (1 + R.sum('mdp') / 100)));
    }
});

test('защита, равная K, режет ровно половину урона', () => {
  assert.equal(halfDamageDefense(50), GAME.KD);
  for (const c of CLASS_IDS)
    for (const l of [1, 20, 50]) {
      const { pd, md } = heroAt(c, l, 5);
      for (const [def, key] of [[pd, 'pdr'], [md, 'mdr']])
        withValue(GAME, 'KD', (def * 1140) / (22 * l + 40), () => near(heroAt(c, l, 5)[key], 50, `${c} ${l} ${key}`));
      const R = heroAt(c, l, 5);
      assert.ok(R.pdr > 0 && R.pdr < 100 && R.mdr > 0 && R.mdr < 100);
    }
});

test('выше уровень или качество - главные числа не меньше', () => {
  for (const c of CLASS_IDS) {
    const all = Array.from({ length: 50 }, (_, i) => Array.from({ length: 11 }, (_, q) => heroAt(c, i + 1, q))),
      check = (a, b, name) => {
        for (const k of MAIN) assert.ok(b[k] >= a[k], `${c}, ${name}: ${k} упало с ${a[k]} до ${b[k]}`);
      };
    all.forEach((row, i) =>
      row.forEach((R, q) => {
        if (all[i + 1]) check(R, all[i + 1][q], `качество ${q}, уровень ${i + 1} -> ${i + 2}`);
        if (row[q + 1]) check(R, row[q + 1], `уровень ${i + 1}, качество ${q} -> ${q + 1}`);
      }),
    );
  }
});

test('от качества растут урон в секунду и запас, шаг виден', () => {
  for (const c of CLASS_IDS)
    for (let q = 0; q < 10; q++) {
      const a = heroAt(c, 50, q),
        b = heroAt(c, 50, q + 1);
      for (const k of ['dps', 'ehp', 'all']) assert.ok(b[k] > a[k] * 1.01, `${c}, качество ${q + 1}: ${k} ${a[k]} -> ${b[k]}`);
    }
});

test('сломанные вещи не считаются, сравнение считает их целыми', () => {
  const full = calcHero('w', 0, 50, () => 7);
  hero.dead = 3;
  assert.equal(calcHero('w', 0, 50, () => 7).atk, full.atk, 'поврежденная вещь работает полностью');
  hero.dead = 100;
  const broken = calcHero('w', 0, 50, () => 7);
  assert.equal(broken.pow, 0);
  assert.equal(broken.pd, Math.round(broken.lv.vit * GAME.VPD), 'остается защита от живучести');
  assert.equal(broken.md, Math.round(broken.lv.spi * GAME.SMD), 'остается защита от духа');
  assert.equal(broken.atk, broken.lv.str);
  assert.deepEqual(broken.cnt, {});
  assert.equal(calcBuild(currentBuild()).atk, full.atk);
  assert.equal(hero.dead, 100, 'сравнение возвращает счет смертей');
});

test('бонусы сета включаются на своем пороге и только в эндгейме', () => {
  const by = hero.by.w,
    kinds = n => ({ ...by, k: Object.fromEntries(SET_SLOTS.map((s, i) => [s, i < n ? '0' : 'n'])) }),
    [name, , , , , steps] = SETS.w[0];
  for (let n = 0; n <= SET_SLOTS.length; n++) {
    const got = heroAt('w', 50, 7, 0, kinds(n)).bon.filter(x => x[0] === name).map(x => x[1]);
    assert.deepEqual(got, Object.keys(steps).map(Number).filter(k => k <= n), `${n} вещей`);
  }
  assert.equal(heroAt('w', 49, 10).bon.length, 0);
  assert.equal(heroAt('w', 50, 5).bon.length, 0);
});

test('ручки класса меняют урон, здоровье и защиту пропорционально', () => {
  for (const c of CLASS_IDS)
    for (const [knob, keys] of [['dmg', ['atk']], ['hp', ['hp']], ['def', ['pd', 'md']]]) {
      const a = heroAt(c),
        b = withValue(CLASSES[c].k, knob, CLASSES[c].k[knob] * 2, () => heroAt(c));
      for (const k of MAIN)
        assert.ok(Math.abs(b[k] - a[k] * (keys.includes(k) ? 2 : 1)) <= 1, `${c}, ручка ${knob}: ${k} ${a[k]} -> ${b[k]}`);
    }
});

test('примерка не меняет героя', () => {
  const before = JSON.stringify(hero),
    better = tryChange(b => {
      b.q = 10;
      b.by.k.head = 'n';
    });
  assert.ok(better.atk > calcBuild(currentBuild()).atk);
  assert.equal(JSON.stringify(hero), before);
});
