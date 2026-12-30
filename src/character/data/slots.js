/**
 * Слоты героя: [код, имя, вес в очках, тип, рисунок].
 * Типы: w оружие, o щит, a броня, c плащ и крылья, j бижутерия, x спутники.
 */

/* w - вес слота в очках статов, t - тип: оружие, щит, броня, бижутерия, прочее */
export const SLOTS = [
  ['shoulders', 'Плечи', 0.8, 'a', 'shoulders'],
  ['bracers', 'Наручи', 0.6, 'a', 'bracers'],
  ['hands', 'Перчатки', 0.8, 'a', 'gloves'],
  ['belt', 'Пояс', 0.6, 'a', 'belt'],
  ['legs', 'Ноги', 1.2, 'a', 'legs'],
  ['feet', 'Сапоги', 0.8, 'a', 'boots'],
  ['weapon', 'Оружие', 1.6, 'w', 'sword'],
  ['head', 'Шлем', 1, 'a', 'helmet'],
  ['chest', 'Грудь', 1.4, 'a', 'body'],
  ['cloak', 'Плащ', 0.8, 'c', 'cloak'],
  ['back', 'Рюкзак', 0.4, 'c', 'backpack'],
  ['wings', 'Крылья', 1, 'c', 'wings'],
  ['mount', 'Скакун', 0.6, 'x', 'mount'],
  ['off', 'Щит', 0.8, 'o', 'shield'],
  ['neck', 'Амулет', 0.9, 'j', 'necklace'],
  ['ear1', 'Серьга', 0.6, 'j', 'earring'],
  ['ear2', 'Серьга', 0.6, 'j', 'earring'],
  ['ring1', 'Кольцо', 0.7, 'j', 'ring'],
  ['ring2', 'Кольцо', 0.7, 'j', 'ring'],
  ['spirit', 'Дух', 0.8, 'x', 'spirit'],
  ['pet', 'Питомец', 0.8, 'x', 'pet'],
];

export const SLOT_BY_ID = Object.fromEntries(SLOTS.map(x => [x[0], x]));

export const SET_SLOTS = ['head', 'shoulders', 'chest', 'bracers', 'hands', 'legs', 'feet'];
