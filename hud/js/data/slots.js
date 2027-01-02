/**
 * Панели умений: 3 ряда по 12 ячеек, клавиша каждой ячейки и то, что в ней лежит. Второй набор меняет только нижний ряд.
 */
/* Код клавиши для обработчика: Shift+Digit1, KeyZ, Minus */
const cell = (key, code, id = null) => ({ key, code, id });

export const SLOTS = [
  cell('F2', 'F2', 'potion-health'), cell('F3', 'F3', 'potion-mana'), cell('F4', 'F4', 'honey'), cell('F5', 'F5', 'scroll'), cell('F6', 'F6'), cell('F7', 'F7'),
  cell('Alt 1', 'Alt+Digit1', 'horse'), cell('Alt 2', 'Alt+Digit2', 'lantern'), cell('Alt 3', 'Alt+Digit3', 'lute'), cell('Alt 4', 'Alt+Digit4', 'pack'), cell('Alt 5', 'Alt+Digit5', 'wolf'), cell('Alt 6', 'Alt+Digit6', 'spirit'),
  cell('Shift 1', 'Shift+Digit1', 'silence-dome'), cell('Shift 2', 'Shift+Digit2', 'drain-mana'), cell('Shift 3', 'Shift+Digit3', 'power-surge'), cell('Shift 4', 'Shift+Digit4', 'barrier'), cell('Z', 'KeyZ', 'teleport'), cell('X', 'KeyX'),
  cell('R', 'KeyR', 'dodge'), cell('F', 'KeyF', 'break-free'), cell('V', 'KeyV'), cell('G', 'KeyG'), cell('Ctrl 1', 'Control+Digit1', 'staff-ash'), cell('Ctrl 2', 'Control+Digit2', 'staff-ember'),
  cell('1', 'Digit1', 'fireball'), cell('2', 'Digit2', 'ice-spear'), cell('3', 'Digit3', 'lightning'), cell('4', 'Digit4', 'explosion'), cell('5', 'Digit5', 'fire-rain'), cell('6', 'Digit6', 'sparks'),
  cell('7', 'Digit7', 'burning-lens'), cell('8', 'Digit8', 'star-fall'), cell('9', 'Digit9', 'frost'), cell('0', 'Digit0', 'ice-prison'), cell('-', 'Minus', 'whirlpool'), cell('=', 'Equal', 'sleep-dust'),
];

/* Нижний ряд второй страницы пустой: сюда переносят умения, когда панели не закреплены */
export const PAGES = 2;
export const PAGE_ROW = 24;

/* Ячейки, которые занимает сам браузер: F3, F5 и Ctrl с цифрой не перехватываются, работает щелчок */
export const BROWSER_KEYS = new Set(['F3', 'F5', 'F6', 'F7', 'Control+Digit1', 'Control+Digit2']);

export const ITEMS = {
  'potion-health': { name: 'Зілля здоров\'я', about: 'Повертає 1 500 здоров\'я.', count: 18, heal: 1500 },
  'potion-mana': { name: 'Зілля мани', about: 'Повертає 1 800 мани.', count: 9, mana: 1800 },
  'honey': { name: 'Мед', about: 'Відновлення здоров\'я вдвічі швидше, 30 хв.', count: 12, buff: 'honey' },
  'scroll': { name: 'Сувій', about: 'Скидає відновлення всіх умінь.', count: 4, reset: true },
  /* Скакун, питомец и дух: их зовут и отпускают с панели, среди вещей героя их нет */
  'horse': { name: 'Кінь', about: 'Кличе або відпускає скакуна.', toggle: 'horse' },
  'wolf': { name: 'Вовк', about: 'Кличе або відпускає улюбленця.', toggle: 'wolf' },
  'spirit': { name: 'Дух вогню', about: 'Кличе або відпускає духа.', toggle: 'spirit' },
  'lantern': { name: 'Ліхтар', about: 'Вмикає або гасить світло.', toggle: 'lantern' },
  'lute': { name: 'Лютня', about: 'Музика для гурту.', idle: true },
  'pack': { name: 'Ноша', about: 'Додаткове місце для речей.', idle: true },
  'staff-ash': { name: 'Посох зимового ясена', about: 'Зброя зі схильністю до криги.', staff: 'ice' },
  'staff-ember': { name: 'Посох живої жарини', about: 'Зброя зі схильністю до вогню.', staff: 'fire' },
};
