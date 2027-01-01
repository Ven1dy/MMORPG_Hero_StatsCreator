/**
 * Список лучших замен и вещи, которые оценка измерить не может.
 */
import { blindItems } from './blind.js';
import { TYPE_NAMES, changeText, reasonText, signed, slotTitle, tone } from './labels.js';
import { best } from './panel-state.js';
import { ROWS } from './run.js';
import { companionImage, slotImage, weaponImage } from '../../ui/item-image.js';
import { itemCell, itemPicture } from '../../../items/cell.js';
import { plural } from '../../../core/text.js';

/* Рисунок вещи слота при выборе x */
export const imageOf = ({ c, q, uniqueWeapon }, slot, x) =>
  slot in x.co
    ? companionImage(slot, x.co[slot], q[slot])
    : slot === 'weapon' && uniqueWeapon && x.wp >= 0
      ? weaponImage(c, x.wp)
      : slotImage(slot, q[slot], c);

/* Предложенная вещь: что она даст, написано рядом, поэтому карточки при наведении нет */
export const adviceCell = ({ q }, slot, src) => itemCell({ tag: 'span', q: q[slot], pic: itemPicture(src) });

const word = (mark, { name, text }) => `<p class="bi-word"><b>${mark}</b> ${name}: ${text}</p>`;

/* Особенности: посчитанные объясняют прирост, остальные помечены */
export const wordsHtml = ({ plus, minus }) =>
  [
    ...plus.map(x => word(x.counted ? 'Учтено.' : 'Появится, в оценке не посчитано.', x)),
    ...minus.map(x => word(x.counted ? 'Пропадет, учтено.' : 'Пропадет, в оценке не посчитано.', x)),
  ].join('');

const sides = g =>
  `урон <span class="${tone(g.dps)}">${signed(g.dps)}</span><br>выживание <span class="${tone(g.ehp)}">${signed(g.ehp)}</span>`;

function oneRow(model, x, i) {
  const [from, to] = changeText(x, x.A, x.B),
    name = `${slotTitle(x.slot)}, ${TYPE_NAMES[x.type]}`;
  return `<li class="bi-r">
      ${adviceCell(model, x.slot, imageOf(model, x.slot, x.choice))}
      <div class="bi-n">
        <small>${name}</small>
        <h4><s>${from}</s> → ${to}</h4>
        <p>${reasonText(x.why)}</p>
        ${wordsHtml(x.words)}
      </div>
      <div class="bi-g"><b class="${tone(x.gain[model.goal])}">${signed(x.gain[model.goal])}</b><small>${sides(x.gain)}</small></div>
      <button class="btn" type="button" data-c="bestWear:${i}" aria-label="Надеть: ${name}, ${to}">Надеть</button>
    </li>`;
}

function blindRow(model, x, i) {
  const same = x.gain && Math.abs(x.gain.dps) < 0.005 && Math.abs(x.gain.ehp) < 0.005;
  return `<li class="bi-r">
      ${adviceCell(model, x.slot, x.type === 'wp' ? weaponImage(model.c, x.to) : imageOf(model, x.slot, model.start))}
      <div class="bi-n">
        <small>${slotTitle(x.slot)}</small>
        <h4>${x.name}</h4>
        <p>${x.text}</p>
      </div>
      <div class="bi-g"><b>не посчитано</b><small>${x.gain ? (same ? 'без нее урон и выживание прежние' : `без нее:<br>${sides(x.gain)}`) : ''}</small></div>
      ${x.lock ? `<p class="bi-lock">Нужны ${x.lock}</p>` : `<button class="btn" type="button" data-c="bestTry:${i}" aria-label="Надеть: ${x.name}">Надеть</button>`}
    </li>`;
}

/* Именные вещи, доступные сейчас, и по переключателю остальные */
export function blindHtml(value) {
  const all = (value.blind ??= blindItems(value.model)),
    list = all.map((x, i) => [x, i]).filter(([x]) => !x.lock || best.locked);
  if (!list.length) return '';
  return `<details class="bi-blind"${best.locked ? ' open' : ''}>
      <summary>Что оценка измерить не может: ${list.length} ${plural(list.length, 'вещь', 'вещи', 'вещей')}</summary>
      <p class="bi-note">Особенность этих вещей записана словами, в числах героя ее нет. Прирост может быть большим, но подбор его не видит: решай по описанию. Бонусы сетов, записанные словами, тоже не посчитаны.</p>
      <ul class="bi-list">${list.map(([x, i]) => blindRow(value.model, x, i)).join('')}</ul>
    </details>`;
}

export function onesHtml(value) {
  const { model, rows, total } = value,
    rest = total - rows.length;
  return `${
    rows.length
      ? `<ol class="bi-list">${rows.map((x, i) => oneRow(model, x, i)).join('')}</ol>`
      : '<p class="bi-none">Одной заменой эту цель уже не улучшить. Попробуй собрать набор целиком: несколько замен вместе могут дать больше.</p>'
  }
  ${rest > 0 || rows.length > ROWS[0] ? `<button class="btn" type="button" data-c="bestMore" aria-expanded="${best.more}">${best.more ? 'Показать только лучшие' : `Показать еще ${rest}`}</button>` : ''}
  ${blindHtml(value)}`;
}
