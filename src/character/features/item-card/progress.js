/**
 * Нижние блоки карточки: собранный сет, прочность и починка.
 */
import { BOSS_TRIO } from '../../data/boss-items.js';
import { GAME } from '../../data/game.js';
import { SETS } from '../../data/sets.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { bonusList } from '../../ui/bonus-list.js';
import { formatFixed, plural } from '../../../core/text.js';

/* Бонусы сета и боссового набора, в которые входит вещь */
export const setProgress = it =>
  `${
    it.set !== undefined
      ? `<div class="iset" style="--k:${SETS[hero.cls][it.set][3]}">
          <b>${SETS[hero.cls][it.set][0]}: надето ${totals.cnt[it.set]}</b>
          <ul class="bn">${bonusList(SETS[hero.cls][it.set][5], totals.cnt[it.set])}</ul>
        </div>`
      : ''
  }${
    it.trio
      ? `<div class="iset" style="--k:#ff5560">
          <b>${BOSS_TRIO[hero.cls][0]}: надето ${totals.tr} из 3</b>
          <ul class="bn">${bonusList(BOSS_TRIO[hero.cls][1], totals.tr)}</ul>
        </div>`
      : ''
  }`;

export const durabilityHtml = it => `<div class="dur${it.dur ? '' : ' zero'}">
    <span>Прочность <b>${it.dur} / ${it.dm}</b></span><i><u style="width:${(it.dur / it.dm) * 100}%"></u></i><small>${it.dur ? `Хватит на ${Math.ceil(it.dur / GAME.DEATH)} ${plural(Math.ceil(it.dur / GAME.DEATH), 'смерть', 'смерти', 'смертей')}. Починка 10 прочности: ${formatFixed(it.f10)} золота.` : 'Сломана: ни защиты, ни статов, ни доп. характеристик, пока не починишь.'}</small>
    <div>
      <button data-c="die">Смерть: -${GAME.DEATH}</button><button data-c="fix" ${hero.dead ? '' : 'disabled'}>Починить все${hero.dead ? `: ${formatFixed(totals.items.reduce((a, x) => a + x.fix, 0))}` : ''}</button>
    </div>
  </div>`;
