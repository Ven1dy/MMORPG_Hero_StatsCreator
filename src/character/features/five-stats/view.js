/**
 * Раздел «Пять характеристик»: сколько с уровня, сколько со шмота.
 */
import { CLASSES, CLASS_IDS } from '../../data/classes.js';
import { STATS } from '../../data/stats.js';
import { pointsGive } from '../../rules/explain/main.js';
import { totals } from '../../totals.js';
import { icon } from '../../ui/icon.js';
import { $ } from '../../../core/dom.js';
import { formatFixed } from '../../../core/text.js';

const WHOSE = { w: 'воина', a: 'лучника', m: 'мага' };

/* У кого характеристика растет с уровнем и стоит на вещах */
const ownersOf = k => {
  const l = CLASS_IDS.filter(c => k in CLASSES[c].s);
  return l.length === CLASS_IDS.length ? 'всех классов' : l.map(c => WHOSE[c]).join(' и ');
};

export function renderFiveStats() {
  const mx = Math.max(...Object.values(totals.t));
  $('fgrid').innerHTML = ['str', 'agi', 'int', 'vit', 'spi']
    .map(k => {
      const s = STATS[k],
        lv = totals.lv[k] || 0,
        gear = totals.gear[k];
      return `<div class="fc" style="--c:${s.c}" data-tip="stat:${k}" tabindex="0" role="group" aria-label="${s.n}">${icon(s.i)}<h3>${s.n}</h3>
          <b class="n">${formatFixed(totals.t[k])}</b>
          <p>${s.d}</p>
          <p class="one">1 очко: ${pointsGive(k, 1)}</p>
          <div class="fb">
            <i style="width:${(lv / mx) * 100}%"></i><u style="width:${(gear / mx) * 100}%"></u>
          </div>
          <small>${formatFixed(lv)} с уровня, ${formatFixed(gear)} со шмота</small>
          <small>Растет с уровнем и стоит на вещах у ${ownersOf(k)}</small>
        </div>`;
    })
    .join('');
}
