/**
 * Контрольные числа героя: итоги трех классов на разных уровнях и качествах, обе расы, доп. характеристики, сравнительная польза.
 */
import { heroAt, resetHero } from '../helpers/hero.js';
import { test } from 'node:test';
import { snapshot } from '../helpers/snapshot.js';
import { CLASSES, CLASS_IDS } from '../../src/character/data/classes.js';
import { QUALITY } from '../../src/character/data/quality.js';
import { RACES } from '../../src/character/data/races.js';
import { SECONDARY, isPlanned } from '../../src/character/data/secondary.js';
import { TARGETS } from '../../src/character/rules/worth-fight.js';
import { gainOf, power } from '../../src/character/rules/worth.js';

/* [уровень, качество]. На 50 уровне с Legendary включаются сеты, имморталки и уникальное оружие */
const POINTS = [
  [1, 1],
  [10, 2],
  [25, 4],
  [40, 5],
  [50, 0],
  [50, 6],
  [50, 7],
  [50, 10],
];

const totalsOf = R => ({
  Урон: R.atk,
  Здоровье: R.hp,
  Мана: R.mp,
  'Физ. защита': R.pd,
  'Маг. защита': R.md,
  'Частота оружия': R.sum('wsp'),
  'Сила вещей': R.pow,
  'Урон в секунду': R.dps,
  'Запас до смерти': R.ehp,
  'Здоровье за порцию, %': R.hpr,
  'Мана за порцию, %': R.mpr,
});

test('итоги героев', () => {
  resetHero();
  const out = {};
  for (const c of CLASS_IDS)
    for (const race of RACES.keys())
      for (const [l, q] of race ? [POINTS.at(-2)] : POINTS)
        out[`${CLASSES[c].n}, ${RACES[race][0].toLowerCase()}, уровень ${l}, ${QUALITY[q][0]}`] = totalsOf(heroAt(c, l, q, race));
  snapshot('heroes', out);
});

test('доп. характеристики героев 50 уровня в Celestial', () => {
  resetHero();
  const out = {};
  for (const c of CLASS_IDS) {
    const { v } = heroAt(c, 50, 10);
    out[CLASSES[c].n] = Object.fromEntries(Object.keys(v).filter(id => v[id]).map(id => [`${SECONDARY[id][0]} (${id})`, v[id]]));
  }
  snapshot('heroes-secondary', out);
});

test('оценка урона, выживания и пользы характеристик', () => {
  resetHero();
  const out = {};
  for (const c of CLASS_IDS) {
    const R = heroAt(c, 50, 7),
      name = CLASSES[c].n;
    for (const target in TARGETS) {
      const p = power(R, target);
      out[`${name}, цель ${TARGETS[target].n.toLowerCase()}`] = { 'Урон в секунду': p.dps, Запас: p.ehp };
    }
    out[`${name}, прирост против игрока, %`] = Object.fromEntries(
      Object.keys(SECONDARY).filter(id => !isPlanned(id)).map(id => [`${SECONDARY[id][0]} (${id})`, gainOf(R, id, SECONDARY[id][1], 'player').all]),
    );
  }
  snapshot('heroes-worth', out);
});
