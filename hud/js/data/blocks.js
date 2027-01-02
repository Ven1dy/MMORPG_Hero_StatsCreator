/**
 * Части интерфейса, которые игрок двигает и растягивает. size - границы ширины и высоты, scale - границы пропорционального увеличения.
 * parts - что еще входит в рамку части, over - запас сверху для скрытых строк, sides - стороны, за которые тянут без режима расстановки.
 */
const CORNERS = ['nw', 'ne', 'sw', 'se'];
const ALL = ['n', 's', 'e', 'w', ...CORNERS];
const LINE = { minW: 120, minH: 12, maxW: 1000, maxH: 60 };
const grows = { scale: { min: 0.6, max: 2.5 }, sides: CORNERS };
/* По углам ряда ячейки, поэтому его тянут за полосы слева и справа */
const ROW = { ...grows, sides: ['w', 'e'] };

export const BLOCKS = [
  { id: 'name', name: 'Ім\'я', ...grows },
  { id: 'hp', name: 'Здоров\'я', size: LINE, sides: ALL },
  { id: 'mana', name: 'Мана', size: LINE, sides: ALL },
  { id: 'buffs', name: 'Бафи', ...grows },
  { id: 'debuffs', name: 'Дебафи', ...grows },
  { id: 'aim', name: 'Ціль', size: { minW: 240, minH: 50, maxW: 1100, maxH: 110 }, sides: ALL },
  { id: 'aimfx', name: 'Ефекти цілі', ...grows },
  { id: 'news', name: 'Оголошення', ...grows, sides: [] },
  { id: 'maps', name: 'Варіанти карти', ...grows },
  { id: 'place', name: 'Місце і час', ...grows },
  /* В левом нижнем углу карты стоят кнопки */
  { id: 'map', name: 'Карта', scale: { min: 0.6, max: 3 }, sides: ['nw', 'ne', 'se'] },
  { id: 'tracker', name: 'Завдання', parts: '.tracker-head', size: { minW: 240, minH: 110, maxW: 640, maxH: 940, top: 40 }, sides: ALL },
  { id: 'chat', name: 'Чат', parts: '.chat-tabs', size: { minW: 320, minH: 110, maxW: 1000, maxH: 900, top: 44 }, sides: ALL },
  { id: 'cast', name: 'Каст', over: 76, size: LINE, sides: ALL },
  { id: 'row1', name: 'Вміння, ряд 1', ...ROW },
  { id: 'row2', name: 'Вміння, ряд 2', ...ROW },
  { id: 'row3', name: 'Вміння, ряд 3', parts: '.pager, .lock', ...ROW },
  { id: 'menu', name: 'Меню', parts: '.menu-top', ...grows },
  { id: 'exp', name: 'Досвід', size: { minW: 300, minH: 8, maxW: 6000, maxH: 40 }, sides: [] },
  /* Окно закрыто, пока части переставляют, поэтому рамки у него нет: его тянут за шапку */
  { id: 'window', name: '', sides: [] },
];

/* Части, которые можно двигать и растягивать вместе. До разделения интерфейса под этими именами хранились места целых блоков */
export const GROUPS = [
  { id: 'hero', name: 'Увесь герой', of: ['name', 'hp', 'mana', 'buffs', 'debuffs'] },
  { id: 'foe', name: 'Уся ціль', of: ['aim', 'aimfx'] },
  { id: 'corner', name: 'Карта з написом', of: ['place', 'map'] },
  { id: 'panels', name: 'Усі вміння', of: ['row1', 'row2', 'row3'] },
];
