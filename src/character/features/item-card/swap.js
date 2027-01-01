/**
 * Замена вещи прямо в карточке: кнопка «Заменить» и список всех вещей для этого слота и класса.
 */
import { ENDGAME_QUALITY, MAX_LEVEL } from '../../data/game.js';
import { QUALITY } from '../../data/quality.js';
import { SPECIAL_QUALITY } from '../../data/specials.js';
import { swapNeeds, swapsFor } from '../../rules/swap.js';
import { BOSS_COLOR } from '../../ui/hero-look.js';
import { itemImage } from '../../ui/item-image.js';
import { formatNumber } from '../../../core/text.js';
import { itemCell, itemPicture } from '../../../items/cell.js';
import { anchorOf, openTips, showTip } from '../../../items/tip-show.js';

/* Карточка, в которой открыт список. У каждого открытия карточки свой объект, поэтому в новой список закрыт */
let card = null;

export const swapOpen = slot => !!card && card === openTips.item && card.key === `item:${slot}`;

export const closeSwap = () => void (card = null);

/* Открыть или закрыть список. Карточка при этом закрепляется, иначе она пропадет вместе с указателем */
export function toggleSwap(slot) {
  if (swapOpen(slot)) return closeSwap();
  if (!openTips.item?.pinned) showTip(anchorOf('item'), true);
  card = openTips.item;
}

/* Две встречные стрелки */
const ARROWS = `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.500h15M15 4.500l4 4-4 4M20 15.500H5M9 11.500l-4 4 4 4"/></svg>`;

export const swapButton = (it, open) =>
  `<button type="button" data-c="swap:${it.s}" aria-expanded="${open}">${ARROWS}<span>${open ? 'Назад к вещи' : 'Заменить'}</span></button>`;

const NEEDS = {
  named: `Именные вещи работают на ${MAX_LEVEL} уровне с качества ${QUALITY[ENDGAME_QUALITY][0]}. Уровень героя и качество вещи поднимутся сами.`,
  special: `Особое свойство заработает с качества ${QUALITY[SPECIAL_QUALITY][0]}. Выбрать можно сейчас.`,
};

/* Сила новой вещи и разница с надетой */
function powerHtml(x, now) {
  const d = x.it.pow - now.pow;
  return `<span class="swpow"><b>${formatNumber(x.it.pow)}</b>${
    x.on ? '<small>Надета</small>' : d ? `<small class="${d > 0 ? 'swup' : 'swdown'}">${d > 0 ? '+' : '-'}${formatNumber(Math.abs(d))}</small>` : ''
  }</span>`;
}

const rowHtml = (x, now) => {
  const color = x.color ?? (x.it.imm ? BOSS_COLOR : '');
  return `<button type="button" class="swrow" data-c="swapTo:${x.act}" data-focus="swap:${now.s}" aria-pressed="${x.on}"${x.why ? ' disabled' : ''}${color && ` style="--k:${color}"`}>
      ${itemCell({ tag: 'span', q: x.it.q, pic: itemPicture(itemImage(x.it, x.its)) })}
      <span class="swabout"><b>${x.name}</b><small>${x.why || x.text}</small></span>
      ${powerHtml(x, now)}
    </button>`;
};

/* it - надетая вещь, by - выбор героя */
export function swapHtml(it, by) {
  const need = NEEDS[swapNeeds(it)];
  return `<div class="swlist" role="group" aria-label="Чем заменить: ${it.sn}">
      <p class="swhead"><span>Чем заменить</span><span>Сила</span></p>
      ${need ? `<p class="lock">${need}</p>` : ''}
      ${swapsFor(it, by)
        .map(x => rowHtml(x, it))
        .join('')}
    </div>`;
}
