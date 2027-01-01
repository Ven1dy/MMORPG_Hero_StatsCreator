/**
 * Мастерская: обработка вещей или камни ювелира, рядом витрина шедевров.
 */
import { BRANCHES, FORKS } from '../../data/branches.js';
import { ITEMS } from '../../data/items.js';
import { MASTERPIECES } from '../../data/masterpieces.js';
import { PROPS } from '../../data/props.js';
import { QUALITY } from '../../data/quality.js';
import { STONES, STONE_MIN_QUALITY, TREATMENTS } from '../../data/treatments.js';
import { propValue } from '../../rules/props.js';
import { costText } from '../../rules/trade.js';
import { isStoneOpen, stoneCost, stoneQuality, stoneStock } from '../../rules/treatments.js';
import { missingResources } from '../../rules/upgrade.js';
import { state } from '../../state.js';
import { itemIcon } from '../../ui/icon.js';
import { treatmentChips } from '../../ui/treatment-chips.js';

const TREATMENT_NOTE = [
  'Наносится на каждое созданное оружие. Готовое, в том числе добытое, точат в карточке вещи в разделе «Персонаж и лут».',
  'Ставится только при создании брони. Для разных данжей нужны разные комплекты.',
];

const treatmentPanel = (k, i) => `<h3>${TREATMENTS[k].n}: ${BRANCHES[k][i].toLowerCase()}</h3>
    <p class="small">${TREATMENT_NOTE[k]} Занимает место первого свойства.</p>
    ${treatmentChips(k, i)}`;

const stoneCard = (id, q, poor, stock) => {
  const s = STONES[id],
    open = isStoneOpen(id),
    mine = stock.filter(x => x.id === id);
  return `<div class="pf-stone ${open ? '' : 'off'}" style="--g:${s.c}"><i class="ra ra-${s.i}"></i><div><b>${s.n}</b>
      <span>${s.k ? 'Броня' : 'Оружие'}: ${PROPS[s.k][s.p]}, до +${propValue(q)}%</span>
      <small>${open ? (mine.length ? 'В запасе: ' + mine.map(x => `${QUALITY[x.q].n} ${x.n}`).join(', ') : 'В запасе нет') : `Развилка 3 ранга: ${FORKS[3][2][s.fork].n.toLowerCase()}`}</small></div>
      <button class="btn" data-cut="${id}" ${open && !poor ? '' : 'disabled'}>Огранить</button></div>`;
};

const stonePanel = () => {
  const q = stoneQuality(),
    cost = stoneCost(q),
    stock = stoneStock(),
    poor = missingResources(cost).length > 0;
  return `<h3>Камни: огранка ${QUALITY[q].n}</h3>
    <p class="small">Цена камня: ${costText(cost)}. Вставляют в оружие и броню от ${QUALITY[STONE_MIN_QUALITY].n} вместо четвертого свойства, прежний камень пропадает.</p>
    <div class="pf-stones">${Object.keys(STONES)
      .map(id => stoneCard(id, q, poor, stock))
      .join('')}</div>`;
};

/* Шедевры по ступеням */
const showcase = k => `<h3>Витрина шедевров</h3>
    <div class="pf-show">
      ${MASTERPIECES.map(m => {
        const it = state.show[k][m.to];
        return it
          ? `<div class="on" style="--c:${QUALITY[it.q].c}" title="${ITEMS[it.t].n}, ${QUALITY[it.q].n}">${itemIcon(ITEMS[it.t], it.q)}<b>${m.to}</b><small>${QUALITY[it.q].n}</small></div>`
          : `<div><i class="ra ra-anvil"></i><b>${m.to}</b><small>${QUALITY[m.q].n}</small></div>`;
      }).join('')}
    </div>`;

export const workshopPanel = () => {
  const k = state.ps;
  return `<div>${TREATMENTS[k] ? treatmentPanel(k, state.bs[k]) : stonePanel()}</div><div>${showcase(k)}</div>`;
};
