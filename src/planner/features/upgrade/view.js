/**
 * Мастер возвышения: выбранная вещь, ряд качеств и слова мастера.
 */
import { $ } from '../../../core/dom.js';
import { QUALITY } from '../../data/quality.js';
import { renderComparison } from './comparison.js';
import { renderPrice } from './price.js';
import { itemAt, missingResources, upgradeCost, upgradeItem, upgradeTarget } from '../../rules/upgrade.js';
import { lootCell } from '../../ui/item-cell.js';
import { qualityGem } from '../../ui/quality-gem.js';

export const master = {
  /* Что скажет мастер при следующей отрисовке */
  message: '',
  open: false,
};

/* Ряд качеств: с каким сравнить. Выбрать можно любое, и ниже нынешнего тоже */
export function renderQualitySteps(it, tq) {
  $('upl').innerHTML = QUALITY.map(
    (x, i) =>
      `<button style="--c:${x.c}" data-ft="${i}" class="${i < it.q ? 'past' : i === it.q ? 'cur' : ''}" aria-pressed="${i === tq}">${qualityGem(i)}${x.n}${i === it.q ? '<small>сейчас</small>' : ''}</button>`,
  ).join('');
}

/* now - вещь уже есть, и при наведении видна ее карточка */
export const bigSlot = (x, now, more = '') => lootCell(x, { tag: 'div', more: ` big${more}`, tip: now });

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

/* Мастер открыт: он занимает место добычи и сумки */
export function renderUpgrade() {
  const it = master.open && upgradeItem(),
    m = master.message;
  master.open = !!it;
  master.message = '';
  $('up').hidden = !it;
  $('sim').classList.toggle('at-master', !!it);
  if (!it) return;
  const tq = upgradeTarget(it),
    c = upgradeCost(it, tq),
    no = missingResources(c);
  $('up').style.setProperty('--tc', QUALITY[tq].c);
  renderQualitySteps(it, tq);
  $('hold').innerHTML = bigSlot(it, true, m ? ' new' : '');
  $('upsay').textContent = m || masterSay(it, tq, no);
  renderComparison(it, itemAt(it, tq));
  renderPrice(it, tq, c, no);
}
