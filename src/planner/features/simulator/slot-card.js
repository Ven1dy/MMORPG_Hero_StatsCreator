/**
 * Карточка пустого слота: что в него надевают и что для него уже есть в сумке.
 */
import { plural } from '../../../core/text.js';
import { clickHint, closeButton } from '../../../items/card.js';
import { ITEMS } from '../../data/items.js';
import { EXISTING_COUNT, SLOT_ABOUT } from '../../data/slot-info.js';
import { slotFamily, slotName } from '../../data/slots.js';
import { state } from '../../state.js';
import { lootCell } from '../../ui/item-cell.js';

/* Слот выбран, пока он пустой и не выбрана вещь */
export const chosenSlot = () => (!state.sel && state.gs && !state.worn[state.gs] ? state.gs : null);

/* Подходящая вещь из сумки: кнопка сразу надевает ее в этот слот */
const bagButton = x =>
  `<button class="btn" data-gw="${x.id}">${lootCell(x, { tag: 'span', tip: false })}<span>Надеть: ${x.n}</span></button>`;

/* При наведении - что это за слот, в закрепленной карточке еще и чем его занять */
export function slotCard(k, pinned) {
  const f = slotFamily(k),
    have = EXISTING_COUNT[f] || 0,
    fits = state.bag.filter(x => ITEMS[x.t].s === f);
  return `<div class="ihead"><div><h3>${slotName(k)}</h3><p class="icat">Слот пустой</p></div>${pinned ? closeButton : ''}</div>
    <p class="nosec">${SLOT_ABOUT[f]}</p>
    ${
      pinned
        ? `${fits.length ? `<p class="nosec">В сумке для этого слота</p><div class="acts fromb">${fits.map(bagButton).join('')}</div>` : ''}
    <div class="acts"><button class="btn main" data-gtry="1">Примерить вещь</button></div>
    <p class="nosec">${have ? `В Classic Idle для этого слота ${have} ${plural(have, 'вещь', 'вещи', 'вещей')}.` : 'В Classic Idle этот слот есть, но самих предметов еще нет: их нужно придумать.'}</p>`
        : clickHint
    }`;
}
