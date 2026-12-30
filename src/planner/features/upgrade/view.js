/**
 * Раздел «Мастер возвышения»: выбор вещи и цели.
 */
import { $ } from '../../../core/dom.js';
import { ITEMS } from '../../data/items.js';
import { QUALITY } from '../../data/quality.js';
import { renderComparison } from './comparison.js';
import { renderPrice } from './price.js';
import { wornItems } from '../../rules/equip.js';
import { missingResources, raiseTo, upgradeCost, upgradeItem, upgradeTarget } from '../../rules/upgrade.js';
import { state } from '../../state.js';
import { itemIcon } from '../../ui/icon.js';
import { qualityGem } from '../../ui/quality-gem.js';

export const master = {
  /* Что скажет мастер при следующей отрисовке */
  message: '',
};

/* Ряд вещей: надетые и из сумки. it - та, что на алтаре */
export function renderItemStrip(it) {
  const cell = x =>
      `<button class="slot it${x === it ? ' sel' : ''}" style="--c:${QUALITY[x.q].c}" data-fit="${x.id}" aria-pressed="${x === it}" title="${x.n}" aria-label="${x.n}, ${QUALITY[x.q].n}, ${x.l} уровень">${itemIcon(ITEMS[x.t])}<small>${x.l}</small></button>`,
    wl = wornItems();
  $('ups').innerHTML =
    (wl.length ? '<span>Надето</span>' + wl.map(cell).join('') : '') +
    (state.bag.length ? '<span>Сумка</span>' + state.bag.map(cell).join('') : '');
}

/* Ряд качеств: до какого поднять */
export function renderQualitySteps(it, top, tq) {
  $('upl').innerHTML = QUALITY.map(
    (x, i) =>
      `<button style="--c:${x.c}" data-ft="${i}" class="${i < it.q ? 'past' : i === it.q ? 'cur' : ''}" aria-pressed="${!top && i === tq}" ${i <= it.q ? 'disabled' : ''}>${qualityGem(i)}${x.n}${i === it.q ? '<small>сейчас</small>' : ''}</button>`,
  ).join('');
}

export const bigSlot = (
  x,
  k = '',
) => `<div class="slot it${x.q > 5 ? ' hi' : ''}${k}" style="--c:${QUALITY[x.q].c}">${itemIcon(ITEMS[x.t])}<small>${x.l}</small>
  </div>`;

/* Весь раздел «Мастер возвышения» */
export function renderUpgrade() {
  const it = upgradeItem(),
    m = master.message;
  master.message = '';
  renderItemStrip(it);
  if (!it) {
    $('upl').innerHTML = $('hold').innerHTML = $('pay').innerHTML = '';
    $('upv').innerHTML = '<p>Вещей нет. Добудь любую в симуляторе лута, и ее можно будет улучшить здесь.</p>';
    $('upsay').textContent = 'Приходи с вещью, хоть со сломанной.';
    return;
  }
  const top = it.q > 9,
    tq = upgradeTarget(it),
    nx = raiseTo(it, tq),
    c = upgradeCost(it, tq),
    no = missingResources(c);
  $('up').style.setProperty('--tc', QUALITY[tq].c);
  renderQualitySteps(it, top, tq);
  $('hold').innerHTML = bigSlot(it, m ? ' new' : '');
  $('upsay').textContent =
    m ||
    (top
      ? 'Выше Celestial ничего нет. Эта вещь уже на вершине.'
      : no.length
        ? 'Вещь хорошая, но ресурсов пока мало. Посмотри, чего не хватает.'
        : `Всего хватает. Сделаю из нее ${QUALITY[tq].n}, без риска сломать.`);
  renderComparison(it, nx, top);
  renderPrice(it, tq, top, c, no);
}
