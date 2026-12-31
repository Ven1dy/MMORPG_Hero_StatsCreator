/**
 * Работа мастера на готовой вещи: заточка оружия и вставка камня.
 */
import { ITEMS } from '../../data/items.js';
import { MAX_PROPS, PROPS } from '../../data/props.js';
import { QUALITY } from '../../data/quality.js';
import { STONES } from '../../data/treatments.js';
import { branchOf } from '../../rules/branches.js';
import { costText } from '../../rules/trade.js';
import { fitsStone, sharpenCost, stoneStock, treatmentOptions } from '../../rules/treatments.js';
import { missingResources } from '../../rules/upgrade.js';

/* Откуда свойство вещи */
export const PROP_FROM = { treatment: 'Обработка мастера', technique: 'Именной прием', stone: 'Камень ювелира' };

const sharpenBlock = it => {
  const cost = sharpenCost(it),
    poor = missingResources(cost).length > 0;
  return `<b>Заточить: ${costText(cost)}</b><div class="pf-chips">
      ${treatmentOptions(0, branchOf(ITEMS[it.t]))
        .map(
          o =>
            `<button data-sh="${o.p}" aria-pressed="${it.tr === o.p}" ${poor || it.tr === o.p ? 'disabled' : ''}><i class="ra ra-${o.i}"></i>${PROPS[0][o.p]}</button>`,
        )
        .join('')}
    </div>`;
};

const stoneBlock = it => {
  const list = stoneStock().filter(s => fitsStone(it, s.id)),
    now = it.gem ? `: сейчас ${STONES[it.gem.id].n}, ${QUALITY[it.gem.q].n}. Он пропадет при замене` : '';
  return `<b>Вставить камень${now}</b>${
    list.length
      ? `<div class="pf-chips">${list.map(s => `<button data-ins="${s.key}" style="--g:${STONES[s.id].c}"><i class="ra ra-${STONES[s.id].i}"></i>${STONES[s.id].n}, ${QUALITY[s.q].n}: ${s.n} шт.</button>`).join('')}</div>`
      : '<p class="small">Подходящих камней нет. Их огранивает ювелир в разделе профессий.</p>'
  }`;
};

/* Пустая строка, если с вещью мастеру делать нечего */
export const masterWork = it => {
  const k = ITEMS[it.t].k,
    parts = [
      k === 0 && MAX_PROPS[it.q] ? sharpenBlock(it) : '',
      Object.keys(STONES).some(id => fitsStone(it, id)) ? stoneBlock(it) : '',
    ].filter(Boolean);
  return parts.length ? `<div class="pf-work">${parts.join('')}</div>` : '';
};
