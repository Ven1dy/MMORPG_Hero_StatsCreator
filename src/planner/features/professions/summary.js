/**
 * Итог ремесла: таблица, в которой по каждой ветке видно все, что дали ранги и выбранные бонусы.
 */
import { plural } from '../../../core/text.js';
import { BRANCHES, BRANCH_MAX_RANK } from '../../data/branches.js';
import { QUALITY } from '../../data/quality.js';
import { craftSummary } from '../../rules/craft-summary.js';
import { craftLimit } from '../../rules/professions.js';
import { state } from '../../state.js';
import { qualityGem } from '../../ui/quality-gem.js';

/* Общая для ремесла механика третьего ранга */
const STYLE_NAME = ['Заточка', 'Подкладка', 'Камни'];

/* Строки таблицы: имя, текст ячейки и отличается ли она от ветки без рангов */
const ROWS = k => [
  ['Лучшая редкость', s => `<span class="pf-sum-gem" style="--c:${QUALITY[s.q].c}">${qualityGem(s.q)}<b class="qt">${QUALITY[s.q].n}</b></span>`, () => true],
  ['Ресурсы на крафт', s => (s.res < 1 ? `-${Math.round((1 - s.res) * 100)}%` : 'полная цена'), s => s.res < 1],
  ['Возврат при разборе', s => `${s.salvage * 100}%`, s => s.salvage > 0.3],
  ['Сила вещи от нормы', s => `${s.spread.join('-')}%`, s => s.spread.join() !== '90,110'],
  [STYLE_NAME[k], s => s.style?.n ?? 'базовый набор', s => s.style],
  ['Именной прием', s => (s.technique ? `${s.technique.n}: ${s.technique.t.toLowerCase()}` : `с ранга ${BRANCH_MAX_RANK}`), s => s.technique],
];

export const summaryPanel = () => {
  const k = state.ps,
    list = craftSummary(k);
  return `<h3>Итог: вещи до ${craftLimit(state.prof[k])} уровня</h3>
    <table>
      <thead><tr><td></td>${list.map((s, i) => `<th scope="col">${BRANCHES[k][i]}${s.waits ? `<small>не выбрано: ${s.waits} ${plural(s.waits, 'бонус', 'бонуса', 'бонусов')}</small>` : ''}</th>`).join('')}</tr></thead>
      <tbody>${ROWS(k)
        .map(([name, text, changed]) => `<tr><th scope="row">${name}</th>${list.map(s => `<td class="${changed(s) ? 'on' : ''}">${text(s)}</td>`).join('')}</tr>`)
        .join('')}</tbody>
    </table>`;
};
