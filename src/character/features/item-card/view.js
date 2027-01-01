/**
 * Карточка вещи: открывается у слота при наведении, щелчок закрепляет ее и добавляет управление.
 */
import { ARMOR_TYPES } from '../../data/armor-types.js';
import { SET_SLOTS } from '../../data/slots.js';
import { QUALITY } from '../../data/quality.js';
import { SPECIAL_QUALITY } from '../../data/specials.js';
import { numbersHtml } from './numbers.js';
import { durabilityHtml, repairButtons, setProgress } from './progress.js';
import { swapButton, swapHtml, swapOpen } from './swap.js';
import { chosenSpecial } from '../../rules/specials.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { cardHead, clickHint, effectBlock } from '../../../items/card.js';
import { itemPicture } from '../../../items/cell.js';
import { lookButton } from '../../../item3d/button.js';
import { heroModel } from '../../../item3d/match.js';
import { itemImage } from '../../ui/item-image.js';
import { qualityGem } from '../../ui/quality-gem.js';
import { whereHtml } from '../../ui/where.js';

/* Имморталка или фишка оружия, особенность спутника */
const effectHtml = it =>
  `${it.imm ? effectBlock('Уникальный эффект', it.imm[0], it.imm[1]) : ''}${it.fx ? effectBlock('Особенность', '', it.fx[1]) : ''}`;

/* Особое свойство. Выбрано, но качество ниже нужного - только строка о том, когда откроется */
const specialHtml = (it, by) =>
  it.sx
    ? effectBlock('Особое свойство', it.sx.n, it.sx.d)
    : chosenSpecial(it.s, by)
      ? `<p class="lock">Особое свойство откроется с ${QUALITY[SPECIAL_QUALITY][0]}.</p>`
      : '';

const lockedNote = (it, pinned) =>
  (it.s === 'weapon' || SET_SLOTS.includes(it.s)) && !it.eg
    ? `<p class="lock">Уникальное оружие, сеты и имморталки включаются на 50 уровне с качества Legendary.${pinned ? ' <button data-c="end">Включить</button>' : ''}
      </p>`
    : '';

const headHtml = (it, pinned, src) =>
  cardHead({
    pic: itemPicture(src),
    name: it.n,
    q: it.q,
    kind: `${it.sn}${it.ar ? `, ${ARMOR_TYPES[it.ar].n.toLowerCase()}` : ''}`,
    level: it.l,
    pinned,
  });

const qualityHtml = it => `<div class="iq" role="group" aria-label="Качество этой вещи">
    ${QUALITY.map((x, i) => `<button data-c="iq:${i}:${it.s}" aria-pressed="${i === it.q}" title="${x[0]}" aria-label="${x[0]}">${qualityGem(i)}</button>`).join('')}
  </div>`;

/* Блоки управления закрепленной карточки, новый блок - одна строка здесь.
   Стоят под шапкой: при смене качества кнопки не сдвигаются из-под указателя */
export const pinnedControls = it => [qualityHtml(it)];

/* Ряд маленьких кнопок под шапкой: модель и, у надетой вещи, замена */
const toolsHtml = (it, by, more = '') => `<div class="itools">${lookButton(heroModel(it, by))}${more}</div>`;

/* Описание вещи. R и by - герой и его выбор, у которых она надета, src - рисунок, tools - кнопки рядом с «3D»,
   controls - блоки под шапкой, fresh - новые доп. характеристики. Им же описана вещь из совета, которую еще не надели */
export const itemAbout = ({ it, R, by, src, pinned, tools = '', controls = '', fresh }) => `${headHtml(it, pinned, src)}
    ${toolsHtml(it, by, tools)}
    ${controls}
    ${numbersHtml(it, pinned, fresh)}
    ${effectHtml(it)}
    ${specialHtml(it, by)}
    ${setProgress(it, R)}
    ${whereHtml(it)}`;

export function itemCardHtml(slot, pinned) {
  const it = totals.items.find(x => x.s === slot);
  if (!it) return '';
  const by = hero.by[it.c],
    open = swapOpen(slot),
    tools = swapButton(it, open);
  if (open) return `${headHtml(it, pinned, itemImage(it))}${toolsHtml(it, by, tools)}${swapHtml(it, by)}`;
  return `${itemAbout({ it, R: totals, by, src: itemImage(it), pinned, tools, controls: pinned ? pinnedControls(it).join('') : '' })}
    ${lockedNote(it, pinned)}
    ${durabilityHtml(it)}
    ${pinned ? repairButtons() : ''}
    ${pinned ? '' : clickHint}`;
}

/* Слоты под героем: карточка над рядом, у остальных сбоку */
const BOTTOM = ['neck', 'ear1', 'ear2', 'ring1', 'ring2', 'pet', 'mount'];

export const itemTip = {
  layer: 'item',
  side: slot => (BOTTOM.includes(slot) ? 'y' : 'x'),
  html: itemCardHtml,
};
