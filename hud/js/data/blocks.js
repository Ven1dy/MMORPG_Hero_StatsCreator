/**
 * Части интерфейса, которые игрок переставляет. parts - что еще входит в рамку части, over - запас сверху для скрытых строк, size - размер и его границы.
 */
export const BLOCKS = [
  { id: 'hero', name: 'Герой' },
  { id: 'foe', name: 'Ціль' },
  { id: 'maps', name: 'Варіанти карти' },
  { id: 'corner', name: 'Карта', parts: '.minimap' },
  { id: 'tracker', name: 'Завдання', parts: '.tracker-head', size: { w: 336, h: 430, minW: 240, minH: 110, maxW: 640, maxH: 940, top: 40 } },
  { id: 'chat', name: 'Чат', parts: '.chat-tabs' },
  { id: 'cast', name: 'Каст', over: 88 },
  { id: 'panels', name: 'Здібності' },
  { id: 'menu', name: 'Меню', parts: '.menu-top' },
  /* Окно закрыто, пока части переставляют, поэтому рамки у него нет: его тянут за шапку */
  { id: 'window', name: '' },
];
