/**
 * Расчет карты: каждый класс против каждого на шести ступенях игры.
 */
import { $ } from '../../../core/dom.js';
import { fightMany } from '../../engine/fight.js';
import { renderBalanceMap } from './view.js';
import { nextTask } from '../tests/run.js';
import { buildFighter } from '../../rules/fighter.js';

export const balanceMap = {
  /* Доли побед: [пара][столбец] */
  shares: null,
  /* Номер запуска карты */
  runId: 0,
  /* Числа менялись после расчета */
  stale: 0,
};

/* Столбцы карты: [подпись, уровень, качество, вещи]. n квестовые, s сеты, b боссы */
export const MAP_COLUMNS = [
  ['10 ур., Magic', 10, 3, 'n'],
  ['25 ур., Epic', 25, 5, 'n'],
  ['40 ур., Epic', 40, 5, 'n'],
  ['50 ур., квестовые Mythic', 50, 7, 'n'],
  ['50 ур., сеты Mythic', 50, 7, 's'],
  ['50 ур., боссы Mythic', 50, 7, 'b'],
];

export const MAP_PAIRS = [
  ['w', 'a'],
  ['w', 'm'],
  ['a', 'm'],
];

/* сеты и боссы: по всем сочетаниям сетов и оружия, чтобы не решала одна сборка */
export function pairShare(a, b, [, l, q, kd], n) {
  let p = 0,
    c = 0;
  const one = (x, y, m, s) => {
      p += fightMany(buildFighter(x, l, q), buildFighter(y, l, q), m, {}, s).p;
      c++;
    },
    f = (c, kd, wp) => ({ c, race: 0, kd, wp });
  if (kd === 'n') one(f(a, 'n', -1), f(b, 'n', -1), n, 7);
  else if (kd === 's') {
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        one(
          f(a, String(i), (i * 2 + j) % 5),
          f(b, String(j), (j * 2 + i + 1) % 5),
          Math.ceil(n / 9),
          i * 31 + j,
        );
  } else
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 2; j++)
        one(f(a, 'b', i), f(b, 'b', (i * 2 + j) % 5), Math.ceil(n / 10), i * 37 + j);
  return p / c;
}

export function markMapStale() {
  balanceMap.stale = balanceMap.shares ? 1 : 0;
  ++balanceMap.runId;
  $('dmapgo').disabled = false;
  if (balanceMap.shares && balanceMap.shares.flat().length < 18) balanceMap.shares = null;
  renderBalanceMap();
}

/* Посчитать карту клетка за клеткой */
export async function runBalanceMap() {
  const me = ++balanceMap.runId;
  balanceMap.stale = 0;
  balanceMap.shares = [[], [], []];
  renderBalanceMap();
  $('dmapgo').disabled = true;
  for (let j = 0; j < MAP_COLUMNS.length; j++)
    for (let i = 0; i < 3; i++) {
      balanceMap.shares[i][j] = pairShare(...MAP_PAIRS[i], MAP_COLUMNS[j], 200);
      await nextTask();
      if (me !== balanceMap.runId) return;
      renderBalanceMap();
    }
  $('dmapgo').disabled = false;
}
