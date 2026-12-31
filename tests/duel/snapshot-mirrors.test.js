/**
 * Контрольные числа: доля побед одинаковых классов с разными сборками на 50 уровне.
 * Это снимок текущего состояния, а не оценка баланса. Обновить: node tools/test.mjs --update tests/duel
 */
import '../helpers/browser.js';
import { test } from 'node:test';
import { snapshot } from '../helpers/snapshot.js';
import { CLASSES } from '../../src/character/data/classes.js';
import { MAP_COLUMNS, pairShare } from '../../src/duel/features/balance-map/run.js';

/* Бои двух воинов самые долгие: их меньше */
const FIGHTS = { w: 20, a: 45, m: 45 };

test('доля побед: воин - воин, лучник - лучник, маг - маг', () => {
  const shares = {};
  for (const c in FIGHTS)
    for (const column of MAP_COLUMNS.filter(x => x[1] === 50))
      shares[`${CLASSES[c].n} против своего класса, ${column[0]}, побед %`] = pairShare(c, c, column, FIGHTS[c]) * 100;
  snapshot('duel-mirrors', shares);
});
