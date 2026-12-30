/**
 * Раздел «Что уже решено». Сами решения лежат в data/decisions.js.
 */
import { $ } from '../../../core/dom.js';
import { BANNER_COLORS, DECISIONS } from '../../data/decisions.js';

/* Флаги с принятыми решениями */
export function renderDecisions() {
  $('dn').innerHTML = DECISIONS.map(
    (x, i) => `<div class="ban" style="--b:${BANNER_COLORS[(i + ((i / 4) | 0)) % BANNER_COLORS.length]}">
        <div>
          <div>
            <i class="ra ra-${x[0]}"></i>
            <h3>${x[1]}</h3>
            <p>${x[2]}</p>
          </div>
        </div>
      </div>`,
  ).join('');
}
