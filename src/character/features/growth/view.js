/**
 * Раздел «Как растет вещь»: таблица одного слота по всем качествам.
 */
import { CLASSES } from '../../data/classes.js';
import { ENDGAME_QUALITY, MAX_LEVEL } from '../../data/game.js';
import { QUALITY } from '../../data/quality.js';
import { SECONDARY, unitOf } from '../../data/secondary.js';
import { SET_SLOTS, SLOT_BY_ID } from '../../data/slots.js';
import { STATS } from '../../data/stats.js';
import { buildItem } from '../../rules/item.js';
import { hero, slotQuality, slotsFor } from '../../state.js';
import { slotImage } from '../../ui/item-image.js';
import { qualityGem } from '../../ui/quality-gem.js';
import { $ } from '../../../core/dom.js';
import { byPlace } from '../../../core/slot-places.js';
import { formatNumber } from '../../../core/text.js';

/* Код строки вещи -> код характеристики героя в подсказке */
const TIP_ID = { pd: 'PD', md: 'MD', wsp: 'WSP' };

const ATTACK_ID = { w: 'ATKW', a: 'ATKA', m: 'ATKM' };

const tipId = id => (id === 'atk' ? ATTACK_ID[hero.cls] : TIP_ID[id] || id);

export function renderGrowth() {
  const s = hero.sel,
    it = QUALITY.map((_, q) => buildItem(hero.cls, s, hero.lv, q)),
    cur = slotQuality(s),
    rows = [],
    get = (id, f, n, u = '', cl = '') => rows.push([n, it.map(f), u, cl, tipId(id)]);
  for (const [i, x] of it[0].base.entries()) get(x[0], o => o.base[i][2], x[1], '', 'bs');
  for (const k of Object.keys(CLASSES[hero.cls].s)) get(k, o => o.a[k], STATS[k].n, '', 'at');
  for (const [id] of it[10].sec)
    get(id, o => o.sec.find(x => x[0] === id)?.[1], SECONDARY[id][0], unitOf(id), 'sec');
  $('gname').textContent = `${SLOT_BY_ID[s][1]}, ${hero.lv} уровень`;
  $('gsl').innerHTML = byPlace(slotsFor(hero.cls))
    .map(
      x =>
        `<button data-c="sel:${x}" aria-pressed="${x === s}"><img src="${slotImage(x)}" alt="">${SLOT_BY_ID[x][1]}</button>`,
    )
    .join('');
  $('gtab').innerHTML = `<thead>
      <tr>
        <th class="name">Характеристика</th>
        ${QUALITY.map((x, i) => `<th class="${i === cur ? 'cur' : ''}" style="--c:${x[1]}">${qualityGem(i)}<span>${x[0]}</span></th>`).join('')}
      </tr>
    </thead>
    <tbody>
      ${rows
        .map(
          ([n, v, u, cl, id]) => `<tr class="${cl}">
              <th class="name" data-tip="stat:${id}" tabindex="0">${n}</th>
              ${v.map((x, i) => `<td class="${i === cur ? 'cur' : ''}${v[i - 1] === undefined && x !== undefined && i && cl === 'sec' ? ' new' : ''}" style="--c:${QUALITY[i][1]}">${x === undefined ? '' : (cl === 'sec' ? '+' : '') + formatNumber(x) + u}</td>`).join('')}
            </tr>`,
        )
        .join('')}
      <tr class="ex">
        <th class="name">Сет или имморталка</th>
        ${QUALITY.map((x, i) => `<td class="${i === cur ? 'cur' : ''}" style="--c:${x[1]}">${i >= ENDGAME_QUALITY && (s === 'weapon' || SET_SLOTS.includes(s)) ? (hero.lv >= MAX_LEVEL ? 'да' : 'с 50') : ''}</td>`).join('')}
      </tr>
    </tbody>`;
}
