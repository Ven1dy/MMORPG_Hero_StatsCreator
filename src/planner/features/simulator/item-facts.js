/**
 * Описание вещи для карточки: числа, свойства, откуда она. Части карточки общие с вкладкой «Герой».
 */
import { BRANCHES } from '../../data/branches.js';
import { ITEMS } from '../../data/items.js';
import { MAIN_STAT, PROPS } from '../../data/props.js';
import { QUALITY } from '../../data/quality.js';
import { slotName } from '../../data/slots.js';
import { SOURCES } from '../../data/sources.js';
import { placeItem, wornSlot } from '../../rules/equip.js';
import { itemPower } from '../../rules/power.js';
import { state } from '../../state.js';
import { itemIcon } from '../../ui/icon.js';
import { cardHead, cardRow, cardSummary } from '../../../items/card.js';
import { lookButton } from '../../../item3d/button.js';
import { plannerModel } from '../../../item3d/match.js';
import { PROP_FROM } from './master-work.js';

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

export function itemFacts(it, pinned) {
  const T = ITEMS[it.t],
    weight = it.w === undefined ? '' : `, ${BRANCHES[1][it.w].toLowerCase()}`;
  return `${cardHead({ pic: itemIcon(T, it.q), name: it.n, q: it.q, kind: slotName(T.s) + weight, level: it.l, pinned })}
    ${lookButton(plannerModel(it, T))}
    ${cardSummary([{ text: itemPower(it), name: MAIN_STAT[T.k] }, comparison(it)])}
    ${it.p?.length ? `<ul class="ilines">${it.p.map(x => propRow(it, x)).join('')}</ul>` : '<p class="nosec">Без дополнительных свойств</p>'}
    <p class="nosec">Откуда: ${SOURCES.find(x => x.id === it.src).n.toLowerCase()}</p>`;
}
