/**
 * Раздел «Мастер возвышения»: выбор вещи и цели.
 */
import { $ } from '../../../core/dom.js';
import { ITEMS } from '../../data/items.js';
import { QUALITY } from '../../data/quality.js';
import { renderComparison } from './comparison.js';
import { renderPrice } from './price.js';
import { wornItems } from '../../rules/equip.js';
import { itemAt, missingResources, upgradeCost, upgradeItem, upgradeTarget } from '../../rules/upgrade.js';
import { state } from '../../state.js';
import { cellLook, itemIcon } from '../../ui/icon.js';
import { qualityGem } from '../../ui/quality-gem.js';

export const master = {
  /* Что скажет мастер при следующей отрисовке */
  message: '',
};

/* Ряд вещей: надетые и из сумки. it - та, что на алтаре */
export function renderItemStrip(it) {
  const cell = x =>
      `<button ${cellLook(x.q, x === it ? ' sel' : '')} data-fit="${x.id}" aria-pressed="${x === it}" title="${x.n}" aria-label="${x.n}, ${QUALITY[x.q].n}, ${x.l} уровень">${itemIcon(ITEMS[x.t], x.q)}<small>${x.l}</small></button>`,
    wl = wornItems();
  $('ups').innerHTML =
    (wl.length ? '<span>Надето</span>' + wl.map(cell).join('') : '') +
    (state.bag.length ? '<span>Сумка</span>' + state.bag.map(cell).join('') : '');
}

/* Ряд качеств: с каким сравнить. Выбрать можно любое, и ниже нынешнего тоже */
export function renderQualitySteps(it, tq) {
  $('upl').innerHTML = QUALITY.map(
    (x, i) =>
      `<button style="--c:${x.c}" data-ft="${i}" class="${i < it.q ? 'past' : i === it.q ? 'cur' : ''}" aria-pressed="${i === tq}">${qualityGem(i)}${x.n}${i === it.q ? '<small>сейчас</small>' : ''}</button>`,
  ).join('');
}

export const bigSlot = (
  x,
  k = '',
) => `<div ${cellLook(x.q, k)}>${itemIcon(ITEMS[x.t], x.q)}<small>${x.l}</small>
  </div>`;

/* Что говорит мастер о выбранном качестве */
function masterSay(it, tq, no) {
  if (tq < it.q) return `Вот какой она была бы в качестве ${QUALITY[tq].n}. Только для сравнения: понижать вещи я не берусь.`;
  if (tq === it.q)
    return it.q > 9
      ? 'Выше Celestial ничего нет. Эта вещь уже на вершине.'
      : 'Такая она сейчас. Выбери другой камень, и я покажу разницу.';
  return no.length
    ? 'Вещь хорошая, но ресурсов пока мало. Посмотри, чего не хватает.'
    : `Всего хватает. Сделаю из нее ${QUALITY[tq].n}, без риска сломать.`;
}

/* Весь раздел «Мастер возвышения» */
export function renderUpgrade() {
  const it = upgradeItem(),
    m = master.message;
  master.message = '';
  renderItemStrip(it);
  if (!it) {
    $('upl').innerHTML = $('hold').innerHTML = $('pay').innerHTML = '';
    $('upv').innerHTML = '<p>Вещей нет. Добудь любую в разделе «Персонаж и лут», и ее можно будет улучшить здесь.</p>';
    $('upsay').textContent = 'Приходи с вещью, хоть со сломанной.';
    return;
  }
  const tq = upgradeTarget(it),
    c = upgradeCost(it, tq),
    no = missingResources(c);
  $('up').style.setProperty('--tc', QUALITY[tq].c);
  renderQualitySteps(it, tq);
  $('hold').innerHTML = bigSlot(it, m ? ' new' : '');
  $('upsay').textContent = m || masterSay(it, tq, no);
  renderComparison(it, itemAt(it, tq));
  renderPrice(it, tq, c, no);
}
