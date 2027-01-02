/**
 * Раздел «Все доп. характеристики»: потолок и слоты, где они живут.
 */
import { CLASSES, CLASS_IDS } from '../../data/classes.js';
import { SECONDARY, isPlanned, unitOf } from '../../data/secondary.js';
import { SLOT_BY_ID } from '../../data/slots.js';
import { SECONDARY_GROUPS } from '../../data/stat-groups.js';
import { choicesFor, propsOf } from '../../rules/props.js';
import { hero, slotsFor } from '../../state.js';
import { totals } from '../../totals.js';
import { icon } from '../../ui/icon.js';
import { slotCell } from '../../ui/slot-cell.js';
import { $ } from '../../../core/dom.js';
import { byPlace } from '../../../core/slot-places.js';
import { formatNumber } from '../../../core/text.js';

const slotName = s => SLOT_BY_ID[s][1];

/* Слоты, где характеристика стоит в сборке класса */
const slotsWith = (c, id) => slotsFor(c).filter(s => propsOf(c, s, hero.by[c]).includes(id));

/* Слоты, куда классу можно ее поставить */
const slotsAllow = (c, id) => slotsFor(c).filter(s => choicesFor(c, s).includes(id));

/* Два кольца и две серьги - одно слово */
const words = list => [...new Set(list.map(slotName))].join(', ').toLowerCase();

const slotButton = s =>
  slotCell(s, { name: slotName(s), attrs: `data-c="sel:${s}"` });

/* Слоты сборки - кнопки, остальные места своего класса и других классов - строка текста */
function whereFound(id) {
  const own = slotsWith(hero.cls, id),
    free = slotsAllow(hero.cls, id).filter(s => !own.includes(s)),
    others = CLASS_IDS.map(c => [CLASSES[c].n, slotsAllow(c, id)]).filter(x => x[1].length),
    text = free.length
      ? `Можно поставить${own.length ? ' еще' : ''}: ${words(free)}`
      : own.length
        ? ''
        : others.map(([n, l]) => `${n}: ${words(l)}`).join('. ');
  return byPlace(own).map(slotButton).join('') + (text ? `<small>${text}</small>` : '');
}

function secondaryCard(id) {
  const [name, top, img, text] = SECONDARY[id],
    u = unitOf(id);
  return `<div class="dr" data-tip="stat:${id}" tabindex="0" role="group" aria-label="${name}">${icon(img || '')}<div>
        <b>${name}</b>
        <p>${text}${isPlanned(id) ? ' <i>Пока только число.</i>' : ''}</p>
      </div>
      <em>до +${formatNumber(top)}${u}<small>сейчас ${formatNumber(totals.v[id])}${u}</small></em>
      <div class="ds">
        ${whereFound(id)}
      </div>
    </div>`;
}

export function renderSecondaryList() {
  $('dgrid').innerHTML = SECONDARY_GROUPS.map(
    g => `<section class="dg">
        <h3>${g.name}</h3>
        <div class="dgparts">
          ${g.parts.map(x => `<div class="dgpart"><h4>${x.name}</h4>${x.ids.map(secondaryCard).join('')}</div>`).join('')}
        </div>
      </section>`,
  ).join('');
}
