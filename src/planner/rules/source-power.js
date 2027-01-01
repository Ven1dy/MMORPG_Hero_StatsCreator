/**
 * Сила вещей каждого источника на уровне героя.
 */
import { BRANCH_MAX_RANK } from '../data/branches.js';
import { QUEST_LEVELS } from '../data/sources.js';
import { openedQualities } from './craft.js';
import { basePower, dungeonMaxQuality } from './power.js';

/* Вещи источников на уровне l: [источник, уровень и качество худшей вещи, то же для лучшей, пояснение] */
export const powerRows = l => {
  const qz = [...QUEST_LEVELS].reverse().find(x => x <= l),
    nx = QUEST_LEVELS.find(x => x > l);
  const dm = dungeonMaxQuality(l),
    co = openedQualities(l, BRANCH_MAX_RANK),
    cm = co.at(-1),
    cn = co[0];
  return [
    ['quest', qz, 0, qz, 0, `вещь ${qz} уровня${nx ? `, следующая на ${nx}` : ', последняя'}`],
    ['mob', Math.max(1, l - 3), 0, l, 2, `вещи ${Math.max(1, l - 3)}-${l} уровня`],
    ['dun', Math.max(1, l - 2), 2, l, dm, `вещи ${Math.max(1, l - 2)}-${l} уровня`],
    [
      'craft',
      l,
      cn,
      l,
      cm,
      l === 50
        ? 'с Ядром и Сердцем'
        : l >= 40
          ? 'ветка ранга 4+ и Ядро'
          : l >= 30
            ? 'ветка от 2 ранга'
            : `если профессия тоже ${l}`,
    ],
    ['hard', 50, 5, 50, 10, 'вещи 50 уровня'],
    ['boss', 50, 6, 50, 10, 'вещи 50 уровня'],
  ];
};

/* { источник: { low, high, note } }: сила худшей и лучшей вещи. Закрытый источник - null */
export const sourcePowers = l =>
  Object.fromEntries(
    powerRows(l).map(([id, l1, q1, l2, q2, note]) => [
      id,
      l < 50 && (id === 'hard' || id === 'boss') ? null : { low: basePower(l1, q1, id), high: basePower(l2, q2, id), note },
    ]),
  );
