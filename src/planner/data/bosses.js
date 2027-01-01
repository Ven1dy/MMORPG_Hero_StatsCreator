/**
 * Мировые боссы: id - имя модели в src/stage3d/bosses и снимка в img/bosses, n - имя из src/character/data/boss-items.js,
 * i - иконка, c - цвет в разделе.
 */

export const BOSSES = [
  { id: 'hydra', n: 'Гидра', i: 'hydra', c: '#7fd894' },
  { id: 'volcano', n: 'Сердце Вулкана', i: 'burning-meteor', c: '#ff9a4d' },
  { id: 'whale', n: 'Небесный Кит', i: 'feathered-wing', c: '#7fcbff' },
  { id: 'dragon', n: 'Дракон', i: 'dragon', c: '#ff7f5c' },
];

/* Шанс именной вещи с одного убийства, %: armor - имморталка этого босса, weapon - уникальное оружие. Черновик */
export const UNIQUE_CHANCE = { armor: 20, weapon: 10 };

/* Сколько силы вещи добавляет уникальный эффект, %. На вкладке «Герой» он дает 60 очков силы, это 12-31% вещи. Черновик */
export const UNIQUE_POWER = 20;
