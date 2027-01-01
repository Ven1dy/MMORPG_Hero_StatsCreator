/**
 * Ячейка вещи: одна на весь сайт. Рамка по качеству, рисунок и уровень в углу. Размер задает --item в styles/tokens.css.
 */
import { QUALITY } from '../character/data/quality.js';

/* Класс, качество и цвет ячейки; more - дополнительные классы.
   Имя data-frame не должно совпадать с именем действия из planner/events.js, иначе нажатие на вещь выполнит его */
export const cellLook = (q, more = '') =>
  `class="slot it${q > 5 ? ' hi' : ''}${more}" data-frame="${q}" style="--c:${QUALITY[q][1]}"`;

export const itemPicture = src => `<img class="pi" src="${src}" alt="" loading="lazy">`;

/* pic - разметка рисунка, attrs - действие, подпись и data-tip карточки, которая открывается при наведении */
export const itemCell = ({ tag = 'button', q, pic, level, more = '', attrs = '' }) =>
  `<${tag} ${cellLook(q, more)}${attrs && ` ${attrs}`}>${pic}${level ? `<small class="lvl">${level}</small>` : ''}</${tag}>`;
