/**
 * Что показывает вещь: одно и то же при наведении и в карточке выбранной вещи. Части карточки общие с вкладкой «Герой».
 */
import { BRANCHES } from '../../data/branches.js';
import { ITEMS } from '../../data/items.js';
import { MAIN_STAT, PROPS } from '../../data/props.js';
import { QUALITY } from '../../data/quality.js';
import { SLOT_ABOUT } from '../../data/slot-info.js';
import { slotFamily, slotName } from '../../data/slots.js';
import { SOURCES } from '../../data/sources.js';
import { findItem, placeItem, wornSlot } from '../../rules/equip.js';
import { itemPower } from '../../rules/power.js';
import { state } from '../../state.js';
import { itemIcon } from '../../ui/icon.js';
import { cardHead, cardRow, cardSummary, clickHint } from '../../../items/card.js';
import { lookButton } from '../../../item3d/button.js';
import { plannerModel } from '../../../item3d/match.js';
import { PROP_FROM } from './master-work.js';
import { SLOT_PLACES } from '../../../core/slot-places.js';

/* Второе число: чем вещь лучше того, что она заменит */
function comparison(it) {
  if (wornSlot(it)) return { text: 'Надето', name: 'сейчас на герое', look: 'iword' };
  const { out } = placeItem(it),
    d = itemPower(it) - out.reduce((a, k) => a + itemPower(state.worn[k]), 0);
  if (!out.length) return { text: `+${d}`, name: 'слот сейчас пустой', look: 'up' };
  return d ? { text: d > 0 ? `+${d}` : d, name: 'к надетому', look: d > 0 ? 'up' : 'down' } : { text: '=', name: 'как надетое' };
}

const propRow = (it, [i, v, from]) =>
  cardRow({ text: `+${v}% ${PROPS[ITEMS[it.t].k][i]}`, note: from ? PROP_FROM[from] : 'Доп.', color: QUALITY[it.q].c });

export function itemFacts(it) {
  const T = ITEMS[it.t],
    weight = it.w === undefined ? '' : `, ${BRANCHES[1][it.w].toLowerCase()}`;
  return `${cardHead({ pic: itemIcon(T, it.q), name: it.n, q: it.q, kind: slotName(T.s) + weight, level: it.l })}
    ${lookButton(plannerModel(it, T))}
    ${cardSummary([{ text: itemPower(it), name: MAIN_STAT[T.k] }, comparison(it)])}
    ${it.p?.length ? `<ul class="ilines">${it.p.map(x => propRow(it, x)).join('')}</ul>` : '<p class="nosec">Без дополнительных свойств</p>'}
    <p class="nosec">Откуда: ${SOURCES.find(x => x.id === it.src).n.toLowerCase()}</p>`;
}

/* Слоты под героем: карточка над рядом, у остальных вещей сбоку */
const sideOf = k => (SLOT_PLACES.bottom.includes(k) ? 'y' : 'x');

export const lootTip = {
  layer: 'item',
  away: true,
  side: id => sideOf(wornSlot(findItem(+id) ?? {})),
  html(id) {
    const it = findItem(+id);
    return it ? itemFacts(it) + clickHint('Выбрать') : '';
  },
};

/* Пустой слот героя */
export const gapTip = {
  layer: 'item',
  away: true,
  side: sideOf,
  html: k => `<div class="ihead"><div><h3>${slotName(k)}</h3><p class="icat">Слот пустой</p></div></div>
    <p class="nosec">${SLOT_ABOUT[slotFamily(k)]}</p>${clickHint('Выбрать слот')}`,
};
