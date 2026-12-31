/**
 * Карточка узла: что дает ранг, его задание, книга мастера и выбор на развилке.
 */
import { plural } from '../../../core/text.js';
import { BRANCHES, BRANCH_MAX_RANK, BRANCH_POINT_LIMIT, RANK_TASKS, TECHNIQUES } from '../../data/branches.js';
import { CORE_COST, HEART_COST, UNLOCK_LEVEL } from '../../data/craft-costs.js';
import { QUALITY } from '../../data/quality.js';
import { forkOptions, forkPick, isBranchStuck, rankQualities } from '../../rules/branches.js';
import { multiplierText } from '../../rules/craft.js';
import { canPractice } from '../../rules/practice.js';
import { state } from '../../state.js';
import { qualityGem } from '../../ui/quality-gem.js';
import { masterBook } from './book.js';

/* Задание ранга и сколько уже засчитано */
const taskBlock = (k, i, r) => {
  const rank = state.br[k][i],
    { n, q } = RANK_TASKS[r - 1],
    done = r === rank + 1 ? state.bx[k][i] : 0;
  if (rank >= r) return '<p class="pf-status on">Ранг взят</p>';
  if (isBranchStuck(k, i))
    return `<p class="pf-status no">Все ${BRANCH_POINT_LIMIT} рангов ремесла заняты. Чтобы расти здесь, сбрось другую ветку.</p>`;
  return `<div class="pf-task"><b>Задание: ${n} ${plural(n, 'вещь', 'вещи', 'вещей')} ветки, ${QUALITY[q].n} или выше</b>
      <div class="pf-steps" role="img" aria-label="Засчитано ${done} из ${n}">${Array.from({ length: n }, (_, j) => `<i class="${j < done ? 'on' : ''}"></i>`).join('')}</div>
      <p class="small">${r > rank + 1 ? `Откроется после ранга ${r - 1}.` : canPractice(k, i) ? 'Первая вещь нового вида или редкости засчитывается за три.' : `Для ${QUALITY[q].n} нужен уровень ремесла ${UNLOCK_LEVEL[q]}: создай шедевр.`}</p>
    </div>`;
};

const forkBody = (k, i, r) => {
  const pick = forkPick(k, i, r),
    open = state.br[k][i] >= r;
  return `<h3>Развилка: один бонус из двух</h3>
    <div class="pf-choice">
      ${forkOptions(k, r)
        .map(
          (o, n) =>
            `<button data-node="${i}-${r}-${n}" aria-pressed="${pick === n}" ${open ? '' : 'disabled'}><i class="ra ra-${o.i}"></i><b>${o.n}</b><span>${o.t}</span><em>${pick === n ? 'Выбрано' : open ? 'Выбрать' : 'Закрыто'}</em></button>`,
        )
        .join('')}
    </div>`;
};

/* Строка редкости: цена, нужный уровень и особые ресурсы */
const qualityRow = (q, lv) => {
  const extra = [
    CORE_COST[q] ? `Ядра данжа: ${CORE_COST[q]}` : '',
    HEART_COST[q] ? `Сердца босса: ${HEART_COST[q]}` : '',
  ].filter(Boolean);
  return `<div class="pf-quality" style="--c:${QUALITY[q].c}">${qualityGem(q)}<div><b class="qt">${QUALITY[q].n}</b>
      <span>Цена ${multiplierText(q)} от Common${extra.length ? '. ' + extra.join(', ') : ''}</span>
      <span class="${lv >= UNLOCK_LEVEL[q] ? 'ok' : 'no'}">Уровень ремесла ${UNLOCK_LEVEL[q]}${lv >= UNLOCK_LEVEL[q] ? ': есть' : `, сейчас ${lv}`}</span></div></div>`;
};

const gemBody = (k, i, r) => {
  const t = TECHNIQUES[k][i],
    top = r === BRANCH_MAX_RANK;
  return `<h3>${top ? 'Вершина ветки' : `Открывает ${QUALITY[rankQualities(r)[0]].n}`}</h3>
    ${top ? `<div class="pf-tech"><i class="ra ra-${t.i}"></i><div><small>Именной прием</small><b>${t.n}</b><span>${t.t}. Второе свойство каждой вещи, созданной в этой ветке.</span></div></div>` : ''}
    ${rankQualities(r)
      .map(q => qualityRow(q, state.prof[k].lv))
      .join('')}`;
};

/* Карточка выбранного узла */
export const nodeCard = () => {
  const k = state.ps,
    i = state.bs[k],
    r = state.nd,
    rank = state.br[k][i],
    off = canPractice(k, i) ? '' : 'disabled';
  return `<p class="pf-kicker">${BRANCHES[k][i]}, ранг ${r} из ${BRANCH_MAX_RANK}</p>
    ${forkOptions(k, r) ? forkBody(k, i, r) : gemBody(k, i, r)}
    ${taskBlock(k, i, r)}
    ${masterBook(k, i)}
    <div class="pbtn">
      <button class="btn" data-bu="${i}" ${off}>+1 вещь</button><button class="btn main" data-brk="${i}" ${off}>${off ? 'Закрыть ранг' : `Закрыть ранг ${rank + 1}`}</button><button class="btn" data-brz="${i}" ${rank || state.bx[k][i] ? '' : 'disabled'}>Сбросить ветку${rank ? `: ${rank} ${plural(rank, 'ранг', 'ранга', 'рангов')}` : ''}</button>
    </div>
    <p class="small">Кнопки засчитывают вещи без цены, чтобы проверить ветку. Крафт за ресурсы - в симуляторе.</p>`;
};
