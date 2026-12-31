/**
 * Иконка вида вещи и ячейка с рамкой по качеству.
 */
import { QUALITY } from '../data/quality.js';

/* Рисунок 64x64 внутри svg */
export const svgIcon = p => `<svg viewBox="0 0 64 64" aria-hidden="true">${p}</svg>`;

/* Рисунок вещи нужного качества. Все рисунки ниже первого экрана, поэтому загружаются при прокрутке к ним */
export const artIcon = (name, q = 1, alt = '') => `<img class="pi" src="img/gear/icon/${name}-${q}.webp" alt="${alt}" loading="lazy">`;

/* it - вид вещи, q - качество. В списках видов качества нет: там показана вещь Common */
export const itemIcon = (it, q = 1) =>
  it.art ? artIcon(it.art, q) : it.i ? `<i class="ra ra-${it.i} ic"></i>` : `<span class="ic">${svgIcon(it.v)}</span>`;

/* Класс, качество и цвет ячейки с вещью; more - дополнительные классы.
   Имя data-frame не должно совпадать с именем действия из events.js, иначе нажатие на вещь выполнит его */
export const cellLook = (q, more = '') =>
  `class="slot it${q > 5 ? ' hi' : ''}${more}" data-frame="${q}" style="--c:${QUALITY[q].c}"`;
