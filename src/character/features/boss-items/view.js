/**
 * Вкладка «Вещи с боссов»: семь имморталок и набор из трех.
 */
import { bossCell } from './tip.js';
import { BOSS_ITEMS, BOSS_TRIO } from '../../data/boss-items.js';
import { SET_SLOTS } from '../../data/slots.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { bonusList } from '../../ui/bonus-list.js';
import { icon } from '../../ui/icon.js';
import { $ } from '../../../core/dom.js';
import { lookButton } from '../../../item3d/button.js';
import { bossModel } from '../../../item3d/match.js';

export function renderBossItems() {
  const c = hero.cls,
    b = hero.by[c];
  $('bgrid').innerHTML =
    SET_SLOTS.map(s => {
      const v = BOSS_ITEMS[c][s],
        on = b.k[s] === 'b';
      return `<div class="look3d-row"><button class="bc${v[3] ? ' tri' : ''}" data-c="k:${s}:${on ? '0' : 'b'}" aria-pressed="${on}">${bossCell(c, s)}<span><b>${v[0]}</b><small>${v[1]}${v[3] ? '. Часть набора' : ''}</small><span>${v[2]}</span></span></button>${lookButton(bossModel(c, s, v[0]), 'look3d-side', '3D')}</div>`;
    }).join('') +
    `<div class="bc trio">
        <span class="slot it crown" data-frame="7" style="--c:#ffc34d">${icon('@crown')}</span><span><b>${BOSS_TRIO[c][0]}</b><small>Боссовый набор: шлем, перчатки и сапоги. Надето ${totals.tr} из 3</small>
          <ul class="bn">${bonusList(BOSS_TRIO[c][1], totals.tr)}</ul>
        </span>
      </div>`;
}
