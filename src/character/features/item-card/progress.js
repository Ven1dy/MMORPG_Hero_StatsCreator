/**
 * Нижние блоки карточки: собранный сет, прочность, цена починки и подсказка про щелчок.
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

/* Бонусы сета и боссового набора, в которые входит вещь */
export function setProgress(it) {
  const set = it.set !== undefined && SETS[hero.cls][it.set],
    [trioName, trioBonuses] = BOSS_TRIO[hero.cls];
  return `${set ? setBlock(`Сет, надето ${totals.cnt[it.set] || 0}`, set[0], set[3], set[5], totals.cnt[it.set] || 0) : ''}${
    it.trio ? setBlock(`Набор с боссов, надето ${totals.tr} из 3`, trioName, '#ff5560', trioBonuses, totals.tr) : ''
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

/* Мышь с подсвеченной левой кнопкой */
const MOUSE = `<svg viewBox="0 0 14 22" aria-hidden="true"><path class="on" d="M7 1.2C4.1 1.2 1.8 3.4 1.8 6.2V9.2H7Z"/><path d="M7 1.2c2.9 0 5.2 2.2 5.2 5V9.2H7Z"/><rect x="1.8" y="9.2" width="10.4" height="10.6" rx="5.2"/></svg>`;

export const clickHint = () => `<p class="ihint"><span>Закрепить и настроить</span>${MOUSE}<small>ЛКМ</small></p>`;
