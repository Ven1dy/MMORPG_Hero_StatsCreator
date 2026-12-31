/**
 * Контрольные числа: длина боя шести пар классов и отдельные бои по seed с уроном каждого умения.
 * Это снимок текущего состояния, а не оценка баланса. Обновить: node tools/test.mjs --update tests/duel
 */
import { arenaFighter } from './battle.js';
import { test } from 'node:test';
import { snapshot } from '../helpers/snapshot.js';
import { CLASSES } from '../../src/character/data/classes.js';
import { fight, fightMany } from '../../src/duel/engine/fight.js';

const title = ([c, kd, wp]) => `${CLASSES[c].n} (вещи ${kd}, оружие ${wp + 1})`;

/* Шесть пар: одинаковые настройки с каждой стороны */
const PAIRS = ['wa', 'wm', 'am', 'ww', 'aa', 'mm'];

/* Отдельные бои: первый боец, второй боец, seed. Вместе задействуют все сеты, вещи с боссов и все виды оружия */
const FIGHTS = [
  [['w', '0', 0], ['a', '0', 0], 1],
  [['w', '1', 1], ['m', '1', 1], 2],
  [['w', '2', 4], ['m', '0', 4], 3],
  [['w', 'b', 3], ['a', 'b', 1], 4],
  [['a', '1', 3], ['m', 'b', 2], 5],
  [['a', '2', 4], ['m', '2', 0], 6],
  [['w', 'b', 2], ['w', 'n', -1], 7],
  [['m', 'b', 3], ['a', '0', 2], 8],
];

const round = v => Math.round(v * 100) / 100;

test('длина боя и отдельные бои', () => {
  const numbers = {};
  for (const [a, b] of PAIRS) {
    const r = fightMany(arenaFighter(a, '1', 1), arenaFighter(b, '1', 1), 30, {}, 100);
    numbers[`${CLASSES[a].n} - ${CLASSES[b].n.toLowerCase()}, 30 боев`] = {
      'побед первого': r.w[0],
      'длина, с': round(r.t),
      'остаток здоровья победителя, %': round(r.hp * 100),
      'урон первого в секунду': round(r.dps[0]),
      'урон второго в секунду': round(r.dps[1]),
    };
  }
  for (const [x, y, seed] of FIGHTS) {
    const r = fight(arenaFighter(...x), arenaFighter(...y), seed, { log: 1 });
    const side = i => ({
      'здоровье, %': round(r.hp[i] * 100),
      'мана, %': round(r.mp[i] * 100),
      лечение: round(r.st[i].heal + r.st[i].reg),
      контроль: round(r.st[i].ctl),
      урон: Object.fromEntries(Object.entries(r.st[i].dmg).map(([n, v]) => [n, round(v)])),
    });
    numbers[`${title(x)} - ${title(y)}, seed ${seed}`] = {
      победитель: r.win < 0 ? 'ничья' : r.win + 1,
      'длина, с': round(r.t),
      'записей в журнале': r.log.length,
      'боец 1': side(0),
      'боец 2': side(1),
    };
  }
  snapshot('duel-fights', numbers);
});
