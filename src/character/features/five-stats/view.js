/**
 * Раздел «Пять характеристик»: сколько с уровня, сколько со шмота.
 */
import { CLASSES } from '../../data/classes.js';
import { STATS } from '../../data/stats.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { icon } from '../../ui/icon.js';
import { $ } from '../../../core/dom.js';
import { formatFixed } from '../../../core/text.js';

export function renderFiveStats() {
  const X = CLASSES[hero.cls],
    mx = Math.max(...Object.values(totals.t));
  $('fgrid').innerHTML = ['str', 'agi', 'int', 'vit', 'spi']
    .map(k => {
      const own = k in X.s,
        s = STATS[k];
      return `<div class="fc${own ? '' : ' off'}" style="--c:${s.c}">${icon(s.i)}<h3>${s.n}</h3>
          <b class="n">${own ? formatFixed(totals.t[k]) : 0}</b>
          <p>${s.d}</p>
          <p class="one">1 очко = ${s.one}</p>
          ${
            own
              ? `<div class="fb">
                  <i style="width:${(totals.lv[k] / mx) * 100}%"></i><u style="width:${(totals.gear[k] / mx) * 100}%"></u>
                </div>
                <small>${totals.lv[k]} с уровня, ${totals.gear[k]} со шмота</small>`
              : `<small>${X.n === 'Маг' ? 'Магу' : X.n === 'Воин' ? 'Воину' : 'Лучнику'} не нужен</small>`
          }
        </div>`;
    })
    .join('');
}
