/**
 * Механики ремесел: заточка оружия, подкладка брони и камни ювелира.
 * p - номер свойства в PROPS своего семейства, он хранится в сохранении.
 */

/* Обработка при крафте: list доступна сразу, learned - варианты развилки третьего ранга, порядок тот же */
export const TREATMENTS = [
  {
    n: 'Заточка',
    none: 'Без заточки',
    list: [
      { p: 2, i: 'sideswipe' },
      { p: 7, i: 'on-target' },
      { p: 5, i: 'fire-symbol' },
    ],
    learned: [
      { p: 0, i: 'dripping-sword' },
      { p: 6, i: 'broken-shield' },
    ],
  },
  {
    n: 'Подкладка',
    none: 'Без подкладки',
    list: [
      { p: 5, i: 'fire-shield' },
      { p: 8, i: 'frost-emblem' },
      { p: 9, i: 'lightning-bolt' },
      { p: 10, i: 'poison-cloud' },
      { p: 11, i: 'sunbeams' },
      { p: 12, i: 'moon-sun' },
    ],
    learned: [
      { p: 0, i: 'health' },
      { p: 7, i: 'eye-shield' },
    ],
  },
];

/* Камни: k - семейство вещи (0 оружие, 1 броня), fork - вариант развилки третьего ранга, без него камень открыт сразу */
export const STONES = {
  amber: { n: 'Янтарь', i: 'gem', c: '#ffb545', k: 0, p: 4 },
  jade: { n: 'Нефрит', i: 'emerald', c: '#7fd6a0', k: 1, p: 4 },
  ruby: { n: 'Рубин', i: 'diamond', c: '#ff5560', k: 0, p: 1, fork: 0 },
  topaz: { n: 'Топаз', i: 'crystals', c: '#ffe066', k: 0, p: 2, fork: 0 },
  opal: { n: 'Опал', i: 'gem', c: '#f3d9ff', k: 1, p: 0, fork: 1 },
  sapphire: { n: 'Сапфир', i: 'sapphire', c: '#5aa9ff', k: 1, p: 6, fork: 1 },
};

/* Камень вставляют только в вещь с четырьмя свойствами: от Epic */
export const STONE_MIN_QUALITY = 5;

/* Цена огранки: доля от крафта украшения той же редкости, без Ядер и Сердец */
export const STONE_PRICE = 0.3;

/* Место в списке свойств, которое занимает каждая механика */
export const PROP_PLACE = { treatment: 0, technique: 1, stone: 3 };
