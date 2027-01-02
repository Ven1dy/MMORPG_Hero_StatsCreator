/**
 * Подсказка характеристики: что это, сколько дает единица, как растет, из чего сложилось число и на каких вещах оно стоит.
 */
import { readStat } from './read-stat.js';
import { statScale } from './stat-scale.js';
import { QUALITY } from '../../data/quality.js';
import { icon } from '../../ui/icon.js';

/* Пробел между разрядами числа делается неразрывным, чтобы перенос не делил число */
const keepNumbers = s => String(s).replace(/(\d)\s(?=\d{3}(?!\d))/g, '$1\u00a0');

/* Сколько дает единица и сколько дает все, что набрано */
const givesBlock = list =>
  list.length
    ? `<dl class="stgive">${list.map(([what, text]) => `<div><dt>${what}</dt><dd>${keepNumbers(text)}</dd></div>`).join('')}</dl>`
    : '';

/* Расчет по строкам. */
const stepsBlock = list =>
  list.length
    ? `<h5>Из чего сложилось</h5><ul class="ststeps">${list
        .map(
          x =>
            `<li${x.total ? ' class="sttotal"' : ''}><span>${x.label}${x.note ? ` <small>${keepNumbers(x.note)}</small>` : ''}</span><b>${x.text}</b></li>`,
        )
        .join('')}</ul>`
    : '';

const place = x => `<span style="--q:${QUALITY[x.q][1]}">${x.name}</span>`;

const itemsBlock = list =>
  list.length
    ? `<h5>Сколько дает каждая вещь</h5><ul class="stitems">${list
        .map(
          x =>
            `<li${x.total ? ' class="sttotal"' : ''}><b>${x.text}</b><p>${x.total ? 'Всего с вещей' : x.items.map(place).join(', ')}${x.note ? ` <small>(${keepNumbers(x.note)})</small>` : ''}</p></li>`,
        )
        .join('')}</ul>`
    : '';

const whereBlock = text => (text ? `<h5>Где взять</h5><p class="stnote">${text}</p>` : '');

export function statTip(id) {
  const x = readStat(id);
  if (!x) return '';
  return `<div class="stcard"${x.color ? ` style="--c:${x.color}"` : ''}>
      <header>${icon(x.icon || '')}<h4>${x.name}${x.kind ? `: ${x.kind}` : ''}</h4><b>${x.text}${x.sub ? `<small>${x.sub}</small>` : ''}</b></header>
      <p>${x.what}</p>
      ${givesBlock(x.gives)}
      ${statScale(x.scale)}
      ${stepsBlock(x.steps)}
      ${x.notes.map(n => `<p class="stnote">${keepNumbers(n)}</p>`).join('')}
      ${itemsBlock(x.items)}
      ${whereBlock(x.where)}
    </div>`;
}
