/**
 * Справка о выбранном слоте.
 */
import { plural } from '../../../core/text.js';
import { ITEMS } from '../../data/items.js';
import { MAIN_STAT } from '../../data/props.js';
import { QUALITY } from '../../data/quality.js';
import { EXISTING_COUNT, SLOT_ABOUT } from '../../data/slot-info.js';
import { slotFamily, slotName } from '../../data/slots.js';
import { TOOLS } from '../../data/tools-and-materials.js';
import { kindsOf } from '../../rules/make-item.js';
import { upgradeNames } from '../../rules/names.js';
import { itemPower } from '../../rules/power.js';
import { state } from '../../state.js';
import { itemIcon } from '../../ui/icon.js';

/* Справка об инструменте профессии */
export const toolInfo = k => {
  const [p, n, t] = TOOLS[k.slice(4)];
  return `<h3>Инструмент: ${n.toLowerCase()}</h3>
    <p>Предмет: ${t}. Ускоряет работу своей профессии и не влияет на бой.</p>
    <p class="small">В Classic Idle: 8 вещей, по одной на каждый материал. Профессий там 11, у нас пока 8, и списки еще нужно свести.</p>`;
};

/* Справка о слоте: что надето, что есть в сумке, какие виды бывают */
export const slotInfo = k => {
  const f = slotFamily(k),
    w = state.worn[k],
    have = EXISTING_COUNT[f] || 0,
    b = state.bag.filter(x => ITEMS[x.t].s === f),
    T = w && ITEMS[w.t],
    kn = kindsOf(f);
  return `<h3>${slotName(k)}</h3>
    <p>${SLOT_ABOUT[f]}</p>
    ${
      w
        ? `<div class="sum" style="--c:${QUALITY[w.q].c}">
            <span class="slot it" style="--c:${QUALITY[w.q].c}">${itemIcon(T)}<small>${w.l}</small></span><span><b>${w.n}</b><span class="small">${QUALITY[w.q].n}, ${MAIN_STAT[T.k].toLowerCase()} ${itemPower(w)}</span></span>
          </div>`
        : '<p class="small">Слот пустой.</p>'
    }
    <div class="pbtn">
      <button class="btn main" data-gtry="1">${w ? 'Примерить другую' : 'Примерить вещь'}</button>${w ? '<button class="btn" data-goff="1">Снять</button>' : ''}${w && w.q < 10 ? `<button class="btn" data-gup="1">${upgradeNames()[2]}</button>` : ''}
    </div>
    ${
      b.length
        ? `<b>В сумке для этого слота</b>
          <div class="fromb">
            ${b.map(x => `<button class="slot it" style="--c:${QUALITY[x.q].c}" data-gw="${x.id}" title="${x.n}" aria-label="Надеть: ${x.n}">${itemIcon(ITEMS[x.t])}<small>${x.l}</small></button>`).join('')}
          </div>`
        : ''
    }
    <b>${kn.length > 1 ? 'Виды: ' + kn.length : 'Вид'}</b>
    <ul class="types">
      ${kn.map(i => `<li>${itemIcon(ITEMS[i])}${ITEMS[i].n}${ITEMS[i].h2 ? ', двуруч.' : ''}</li>`).join('')}
    </ul>
    <p class="small">${have ? `В Classic Idle для этого слота ${have} ${plural(have, 'вещь', 'вещи', 'вещей')}.` : 'В Classic Idle этот слот есть, но самих предметов еще нет: их нужно придумать.'}</p>`;
};
