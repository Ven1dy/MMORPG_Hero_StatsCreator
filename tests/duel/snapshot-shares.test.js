/**
 * Контрольные числа: доля побед разных классов на 50 уровне в трех столбцах карты баланса.
 * Это снимок текущего состояния, а не оценка баланса. Обновить: node tools/test.mjs --update tests/duel
 */
import '../helpers/browser.js';
import { test } from 'node:test';
import { snapshot } from '../helpers/snapshot.js';
import { CLASSES } from '../../src/character/data/classes.js';
import { MAP_COLUMNS, MAP_PAIRS, pairShare } from '../../src/duel/features/balance-map/run.js';

/* Мало для оценки баланса, достаточно, чтобы заметить изменение: при тех же числах доля повторяется точно */
const FIGHTS = 45;

test('доля побед: воин - лучник, воин - маг, лучник - маг', () => {
  const shares = {};
  for (const [a, b] of MAP_PAIRS)
    for (const column of MAP_COLUMNS.filter(c => c[1] === 50))
      shares[`${CLASSES[a].n} - ${CLASSES[b].n.toLowerCase()}, ${column[0]}, побед %`] =
        pairShare(a, b, column, FIGHTS) * 100;
  snapshot('duel-shares', shares);
});
