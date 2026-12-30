/**
 * Раздел «Все доп. характеристики»: потолок и слоты, где они живут.
 */
import { CLASSES } from '../../data/classes.js';
import { SECONDARY, SECONDARY_GROUPS, unitOf } from '../../data/secondary.js';
import { CLASS_POOLS } from '../../data/slot-pools.js';
import { SLOT_BY_ID } from '../../data/slots.js';
import { hero, slotsFor } from '../../state.js';
import { icon } from '../../ui/icon.js';
import { slotImage } from '../../ui/item-image.js';
import { $ } from '../../../core/dom.js';
import { formatNumber } from '../../../core/text.js';

export function renderSecondaryList() {
  const c = hero.cls,
    X = CLASSES[c];
  $('dgrid').innerHTML = SECONDARY_GROUPS.map(
    ([n, l]) => `<div class="dg">
        <h3>${n}</h3>
        ${l
          .split(' ')
          .map(id => {
            const own = slotsFor(c).filter(s => CLASS_POOLS[c][s].includes(id));
            return `<div class="dr${own.length ? '' : ' off'}">${icon(SECONDARY[id][2])}<div>
                  <b>${SECONDARY[id][0]}</b>
                  <p>${SECONDARY[id][3]}</p>
                </div>
                <em>до +${formatNumber(SECONDARY[id][1])}${unitOf(id)}</em>
                <div class="ds">
                  ${own.length ? own.map(s => `<button data-c="sel:${s}" title="${SLOT_BY_ID[s][1]}" aria-label="${SLOT_BY_ID[s][1]}"><img src="${slotImage(s)}" alt=""></button>`).join('') : `<small>Не для класса «${X.n}»</small>`}
                </div>
              </div>`;
          })
          .join('')}
      </div>`,
  ).join('');
}
