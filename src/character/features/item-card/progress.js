/**
 * Нижние блоки карточки: собранный сет, прочность и цена починки.
 */
import { BOSS_TRIO } from '../../data/boss-items.js';
import { GAME } from '../../data/game.js';
import { SETS } from '../../data/sets.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { bonusList } from '../../ui/bonus-list.js';
import { formatFixed, plural } from '../../../core/text.js';

const setBlock = (label, name, color, bonuses, count) => `<div class="ieff" style="--k:${color}">
    <small>${label}</small>
    <b>${name}</b>
    <ul class="bn">${bonusList(bonuses, count)}</ul>
  </div>`;

/* Бонусы сета и боссового набора, в которые входит вещь. R - герой, у которого они посчитаны */
export function setProgress(it, R = totals) {
  const set = it.set !== undefined && SETS[it.c][it.set],
    [trioName, trioBonuses] = BOSS_TRIO[it.c];
  return `${set ? setBlock(`Сет, надето ${R.cnt[it.set] || 0}`, set[0], set[3], set[5], R.cnt[it.set] || 0) : ''}${
    it.trio ? setBlock(`Набор с боссов, надето ${R.tr} из 3`, trioName, '#ff5560', trioBonuses, R.tr) : ''
  }`;
}

const COINS = `<svg viewBox="0 0 24 20" aria-hidden="true"><g fill="#d08a2e" stroke="#4b2a0a"><ellipse cx="8" cy="16" rx="7" ry="3"/><ellipse cx="8" cy="12.5" rx="7" ry="3"/><ellipse cx="8" cy="9" rx="7" ry="3" fill="#f3bd55"/><circle cx="17.5" cy="13" r="5.5" fill="#e8a843"/></g></svg>`;

const deathsLeft = it => {
  const n = Math.ceil(it.dur / GAME.DEATH);
  return `Хватит на ${n} ${plural(n, 'смерть', 'смерти', 'смертей')}`;
};

export const durabilityHtml = it => `<div class="ifoot${it.dur ? '' : ' zero'}">
    <div class="dur">
      <span>Прочность <b>${it.dur} / ${it.dm}</b></span>
      <i><u style="width:${(it.dur / it.dm) * 100}%"></u></i>
      <small>${it.dur ? deathsLeft(it) : 'Сломана: ни защиты, ни статов, ни доп. характеристик, пока не починишь.'}</small>
    </div>
    <div class="iprice"><span>Починка 10 ед.</span><b>${COINS}${formatFixed(it.f10)}</b></div>
  </div>`;

/* Смерть и починка действуют на все вещи сразу */
export const repairButtons = () => `<div class="irep">
    <button data-c="die">Смерть: -${GAME.DEATH}</button><button data-c="fix" ${hero.dead ? '' : 'disabled'}>Починить все${hero.dead ? `: ${formatFixed(totals.items.reduce((a, x) => a + x.fix, 0))}` : ''}</button>
  </div>`;
