/**
 * Кнопка "Посмотреть в 3D". Нажатие обрабатывает window.js: описание вещи записано в data-look3d.
 */

/* Куб с тремя гранями */
const CUBE = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6 20.5 7v10L12 21.4 3.5 17V7Z"/><path d="M3.5 7 12 11.5 20.5 7M12 11.5v9.900"/></svg>`;

const write = item => encodeURIComponent(JSON.stringify(item));
export const readItem = el => JSON.parse(decodeURIComponent(el.dataset.look3d));

/* item - описание из match.js; null - модели нет, кнопки тоже нет. look - класс вида, text - надпись */
export const lookButton = (item, look = 'look3d-bar', text = 'Посмотреть в 3D') =>
  item
    ? `<button type="button" class="${look}" data-look3d="${write(item)}" aria-haspopup="dialog"${text === 'Посмотреть в 3D' ? '' : ' aria-label="Посмотреть в 3D" title="Посмотреть в 3D"'}>${CUBE}<span>${text}</span></button>`
    : '';
