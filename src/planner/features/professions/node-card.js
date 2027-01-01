/**
 * Карточка узла дерева: что дает ранг, выбор на развилке, задание и что мешает его взять.
 */
import { plural } from '../../../core/text.js';
import { BRANCHES, BRANCH_MAX_RANK, BRANCH_POINT_LIMIT, RANK_TASKS, TECHNIQUES } from '../../data/branches.js';
import { CORE_COST, HEART_COST, UNLOCK_LEVEL } from '../../data/craft-costs.js';
import { QUALITY } from '../../data/quality.js';
import { branchRanksUsed, forkOptions, forkPick, rankQualities } from '../../rules/branches.js';
import { multiplierText } from '../../rules/craft.js';
import { rankBlock } from '../../rules/practice.js';
import { state } from '../../state.js';
import { qualityGem } from '../../ui/quality-gem.js';
import { masterBook } from './book.js';

/* Почему узел закрыт */
const blockText = (k, b) =>
  b.limit
    ? `Рангов не хватает: занято ${branchRanksUsed(k)} из ${BRANCH_POINT_LIMIT}. Сбрось другую ветку.`
    : `Задание ранга ${b.rank}: вещи ${QUALITY[b.q].n}. Для них нужен уровень ремесла ${UNLOCK_LEVEL[b.q]}, сейчас ${state.prof[k].lv}. Уровень поднимает шедевр.`;

/* Задание ранга и сколько уже засчитано. Счет и книга мастера видны только у следующего ранга, если он доступен */
const taskBlock = (k, i, r, block) => {
  const { n, q } = RANK_TASKS[r - 1],
    next = !block && r === state.br[k][i] + 1,
    done = next ? state.bx[k][i] : 0;
  return `<div class="pf-task"><b>Задание: ${n} ${plural(n, 'вещь', 'вещи', 'вещей')} ветки, ${QUALITY[q].n} или выше</b>
      ${next ? `<div class="pf-steps" role="img" aria-label="Засчитано ${done} из ${n}">${Array.from({ length: n }, (_, j) => `<i class="${j < done ? 'on' : ''}"></i>`).join('')}</div>` : ''}
      ${next ? '<p class="small">Первая вещь нового вида или редкости засчитывается за три.</p>' : ''}
    </div>${next ? masterBook(k, i) : ''}`;
};

/* Развилка: щелчок по половине берет ранг вместе с бонусом */
const forkBody = (k, i, r, block) => {
  const pick = forkPick(k, i, r),
    taken = state.br[k][i] >= r;
  return `<h3>Один бонус из двух</h3>
    <div class="pf-choice">
      ${forkOptions(k, r)
        .map(
          (o, n) =>
            `<button data-node="${i}-${r}-${n}" aria-pressed="${pick === n}" ${block ? 'disabled' : ''}><i class="ra ra-${o.i}"></i><b>${o.n}</b><span>${o.t}</span><em>${pick === n ? 'Выбрано' : block ? 'Закрыто' : taken ? 'Выбрать' : 'Взять'}</em></button>`,
        )
        .join('')}
    </div>`;
};

/* Строка редкости: цена, нужный уровень и особые ресурсы */
const qualityRow = (q, lv) => {
  const extra = [
      CORE_COST[q] ? `Ядра данжа: ${CORE_COST[q]}` : '',
      HEART_COST[q] ? `Сердца босса: ${HEART_COST[q]}` : '',
    ].filter(Boolean),
    open = lv >= UNLOCK_LEVEL[q];
  return `<div class="pf-quality" style="--c:${QUALITY[q].c}">${qualityGem(q)}<div><b class="qt">${QUALITY[q].n}</b>
      <span>Цена ${multiplierText(q)} от Common${extra.length ? '. ' + extra.join(', ') : ''}</span>
      <span class="${open ? 'ok' : 'no'}">Уровень ремесла ${UNLOCK_LEVEL[q]}${open ? ': есть' : `, сейчас ${lv}`}</span></div></div>`;
};

const gemBody = (k, i, r) => {
  const t = TECHNIQUES[k][i],
    top = r === BRANCH_MAX_RANK;
  return `<h3>${top ? t.n : `Открывает ${QUALITY[rankQualities(r)[0]].n}`}</h3>
    ${top ? `<div class="pf-tech"><i class="ra ra-${t.i}"></i><div><small>Именной прием</small><b>${t.t}</b><span>Второе свойство каждой вещи, созданной в этой ветке.</span></div></div>` : ''}
    ${rankQualities(r)
      .map(q => qualityRow(q, state.prof[k].lv))
      .join('')}`;
};

/* Кнопки нужны касанию: первое открывает карточку, ранг берется уже в ней */
const takeButtons = (k, i, r) => {
  const first = state.br[k][i] + 1;
  return `<div class="pbtn">
      ${forkOptions(k, r) ? '' : `<button class="btn main" data-node="${i}-${r}">${r > first ? `Взять ранги ${first}-${r}` : `Взять ранг ${r}`}</button>`}
      ${r === first ? `<button class="btn" data-bu="${i}">+1 вещь</button>` : ''}
    </div>`;
};

/* Карточка узла: i - ветка, r - ранг */
export const nodeCard = (i, r) => {
  const k = state.ps,
    taken = state.br[k][i] >= r,
    block = rankBlock(k, i, r);
  return `<p class="pf-kicker"><span>${BRANCHES[k][i]}, ранг ${r} из ${BRANCH_MAX_RANK}</span><em class="${taken ? 'on' : block ? 'no' : ''}">${taken ? 'Взят' : block ? 'Закрыт' : 'Доступен'}</em></p>
    ${forkOptions(k, r) ? forkBody(k, i, r, block) : gemBody(k, i, r)}
    ${block ? `<p class="pf-status no">${blockText(k, block)}</p>` : ''}
    ${taken ? '' : taskBlock(k, i, r, block)}
    ${taken || block ? '' : takeButtons(k, i, r)}`;
};
