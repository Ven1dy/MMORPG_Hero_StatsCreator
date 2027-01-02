/**
 * Четыре места доп. характеристик и раскрытый список: что можно поставить и почему нельзя.
 */
import { panel } from './panel-state.js';
import { placesOf } from './place-info.js';
import { GAME } from '../../data/game.js';
import { QUALITY } from '../../data/quality.js';
import { SECONDARY, isPlanned, unitOf } from '../../data/secondary.js';
import { CLASS_POOLS } from '../../data/slot-pools.js';
import { groupsFor } from '../../data/stat-groups.js';
import { secondaryValue } from '../../rules/quality.js';
import { choicesFor, countSame, propsOf, whyNot } from '../../rules/props.js';
import { hero, slotsFor } from '../../state.js';
import { icon } from '../../ui/icon.js';
import { formatNumber } from '../../../core/text.js';

const plus = (id, v) => `+${formatNumber(v)}${unitOf(id)}`;

export const qualityName = q => `<span style="color:${QUALITY[q][1]}">${QUALITY[q][0]}</span>`;

/* Почему стоящая на месте характеристика сейчас не работает */
function stateText({ value, opens }) {
  if (value !== undefined) return '';
  if (opens < 0) return `Не помещается: на вещи не больше ${GAME.NL}`;
  return `Откроется с ${qualityName(opens)}`;
}

function optionButton(it, place, id, level) {
  const { c, s, l } = it,
    by = hero.by[c],
    slots = slotsFor(c),
    on = propsOf(c, s, by)[place] === id,
    why = on ? '' : whyNot(c, s, place, id, by, slots),
    n = countSame(c, id, by, slots),
    count = n ? `На вещах: ${n} из ${GAME.SAME}` : '',
    note = why || [count, isPlanned(id) ? 'Пока только число' : ''].filter(Boolean).join('. ');
  return `<button class="ipopt" data-c="prop:${s}:${place}:${id}" data-say="${SECONDARY[id][0]}" aria-pressed="${on}"${why ? ' disabled' : ''}>
      ${icon(SECONDARY[id][2])}<span>${SECONDARY[id][0]}${CLASS_POOLS[c][s][place] === id ? ' <u>стандартная</u>' : ''}${note ? `<small>${note}</small>` : ''}</span><b>${plus(id, secondaryValue(id, l, level))}</b>
    </button>`;
}

/* Список характеристик места. Числа - на уровне вещи; для закрытого места на качестве, где оно откроется */
function optionList(it, place) {
  const level = Math.max(it.q, place + 2),
    can = choicesFor(it.c, it.s),
    optionPart = x => `<h5>${x.name}</h5>
            <div class="ipopts">${x.ids.map(id => optionButton(it, place, id, level)).join('')}</div>`;
  return `<div class="iplist" id="iplist">
      <p>${level > it.q ? `Место закрыто, числа показаны для ${qualityName(level)}.` : 'Числа для этой вещи на ее уровне и качестве.'}</p>
      ${groupsFor([it.c], id => can.includes(id))
        .map(g => `<h4>${g.name}</h4>${g.parts.map(optionPart).join('')}`)
        .join('')}
    </div>`;
}

function placeRow(it, p, i) {
  const { id, value, opens } = p,
    note = stateText(p),
    body = `<i>${i + 1}</i>${icon(SECONDARY[id][2])}<span><span data-tip="stat:${id}">${SECONDARY[id][0]}</span>${note ? `<small>${note}</small>` : ''}</span><b>${value === undefined ? '' : plus(id, value)}</b>`,
    open = panel.open === i;
  /* строка без шансов появиться на вещи: выбирать в ней нечего */
  if (opens < 0) return `<div class="ipplace ipoff">${body}</div>`;
  return `<button class="ipplace${value === undefined ? ' ipoff' : ''}" data-c="propopen:${i}" aria-expanded="${open}"${open ? ' aria-controls="iplist"' : ''}>${body}<em>${open ? 'Закрыть' : 'Заменить'}</em></button>${open ? optionList(it, i) : ''}`;
}

export function placesHtml(it) {
  return `<h3>Доп. характеристики</h3>
    ${placesOf(it.c, it.s, it.l, it.q, hero.by[it.c])
      .map((p, i) => placeRow(it, p, i))
      .join('')}`;
}
