/**
 * Карточка пустого слота: что в него надевают и что для него уже есть в сумке.
 */
import { plural } from '../../../core/text.js';
import { ITEMS } from '../../data/items.js';
import { EXISTING_COUNT, SLOT_ABOUT } from '../../data/slot-info.js';
import { slotFamily, slotName } from '../../data/slots.js';
import { state } from '../../state.js';
import { cellLook, itemIcon } from '../../ui/icon.js';

/* Слот выбран, пока он пустой и не выбрана вещь */
export const chosenSlot = () => (!state.sel && state.gs && !state.worn[state.gs] ? state.gs : null);

const bagButton = x =>
  `<button ${cellLook(x.q)} data-gw="${x.id}" title="${x.n}" aria-label="Надеть: ${x.n}">${itemIcon(ITEMS[x.t], x.q)}<small>${x.l}</small></button>`;

export function slotCard(k) {
  const f = slotFamily(k),
    have = EXISTING_COUNT[f] || 0,
    fits = state.bag.filter(x => ITEMS[x.t].s === f);
  return `<h4>${slotName(k)}</h4>
    <p>Слот пустой. ${SLOT_ABOUT[f]}</p>
    ${fits.length ? `<b>В сумке для этого слота</b><div class="fromb">${fits.map(bagButton).join('')}</div>` : ''}
    <div class="acts"><button class="btn main" data-gtry="1">Примерить вещь</button></div>
    <p class="small">${have ? `В Classic Idle для этого слота ${have} ${plural(have, 'вещь', 'вещи', 'вещей')}.` : 'В Classic Idle этот слот есть, но самих предметов еще нет: их нужно придумать.'}</p>`;
}
