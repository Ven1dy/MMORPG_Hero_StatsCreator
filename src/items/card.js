/**
 * Части карточки вещи. Из них собраны карточки на всех вкладках.
 */
import { QUALITY } from '../character/data/quality.js';

export const closeButton = '<button class="iclose" data-tip-close aria-label="Закрыть карточку" title="Закрыть (Esc)">✕</button>';

/* pic - разметка рисунка, kind - что это за вещь, pinned - показать крестик */
export const cardHead = ({ pic, name, q, kind, level, pinned }) => `<div class="ihead" style="--c:${QUALITY[q][1]}">
    <span class="ipic">${pic}</span>
    <div>
      <h3>${name}</h3>
      <p class="iq0">${QUALITY[q][0]}</p>
      <p class="icat"><span>${kind}</span><span>Уровень ${level}</span></p>
    </div>
    ${pinned ? closeButton : ''}
  </div>`;

/* Главные числа в ряд. Число: { text, name, look - класс, attrs } */
export const cardSummary = list => `<div class="isum">
    ${list.map(({ text, name, look = '', attrs = '' }) => `<div class="${look}" ${attrs}><b>${text}</b><span>${name}</span></div>`).join('')}
  </div>`;

/* Строка свойства: note - откуда оно, color - цвет ромбика и текста */
export const cardRow = ({ text, note = '', color = '', look = '', attrs = '' }) =>
  `<li class="${look}" ${attrs}${color && ` style="--p:${color}"`}><span>${text}</span>${note && `<small>${note}</small>`}</li>`;

export const effectBlock = (label, name, text) => `<div class="ieff"><small>${label}</small>${name ? `<b>${name}</b>` : ''}<p>${text}</p></div>`;

/* Мышь с подсвеченной левой кнопкой */
const MOUSE = `<svg viewBox="0 0 14 22" aria-hidden="true"><path class="on" d="M7 1.2C4.1 1.2 1.8 3.4 1.8 6.2V9.2H7Z"/><path d="M7 1.2c2.9 0 5.2 2.2 5.2 5V9.2H7Z"/><rect x="1.8" y="9.2" width="10.4" height="10.6" rx="5.2"/></svg>`;

/* Что сделает щелчок по вещи: у всех карточек одно и то же */
export const clickHint = `<p class="ihint"><span>Закрепить карточку</span>${MOUSE}<small>ЛКМ</small></p>`;
