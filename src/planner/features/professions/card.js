/**
 * Карточка ремесла: шедевр на следующую ступень и возврат очков.
 */
import { plural } from '../../../core/text.js';
import { BRANCHES } from '../../data/branches.js';
import { UNLOCK_LEVEL } from '../../data/craft-costs.js';
import { ITEMS } from '../../data/items.js';
import { RETURN_PRICE } from '../../data/professions.js';
import { QUALITY } from '../../data/quality.js';
import {
  branchKinds,
  hasMasterpiece,
  masterpieceBlocks,
  masterpieceCost,
  masterpieceKind,
  nextMasterpiece,
  stepPoints,
} from '../../rules/masterpiece.js';
import { titleOf } from '../../rules/professions.js';
import { costText } from '../../rules/trade.js';
import { state } from '../../state.js';
import { itemIcon } from '../../ui/icon.js';

/* Что даст ступень: звание, уровень вещей и редкости */
const stepGain = m => {
  const open = QUALITY.filter((_, q) => UNLOCK_LEVEL[q] > m.from && UNLOCK_LEVEL[q] <= m.to).map(x => x.n);
  return [
    titleOf(m.to) !== titleOf(m.from) ? `звание "${titleOf(m.to).n}"` : '',
    m.to > 10 ? `вещи до ${m.to} уровня` : '',
    open.length ? `${open.length > 1 ? 'редкости' : 'редкость'} ${open.join(', ')}` : '',
  ]
    .filter(Boolean)
    .join(', ');
};

/* Выбор вида вещи и ее цена. Для ступени со старым шедевром не нужны */
const pieceBlock = (k, i, m) =>
  hasMasterpiece(k, m)
    ? '<p>Шедевр этой ступени уже на витрине, нужны только очки.</p>'
    : `<div class="pf-kinds">
      ${branchKinds(k, i)
        .map(
          t =>
            `<button data-ci="${t}" aria-pressed="${t === masterpieceKind(k, i)}" aria-label="${ITEMS[t].n}" title="${ITEMS[t].n}">${itemIcon(ITEMS[t], m.q)}</button>`,
        )
        .join('')}
    </div>
    <p class="pf-piece">${ITEMS[masterpieceKind(k, i)].n}, ${QUALITY[m.q].n}, ${m.l} уровень. Ветка "${BRANCHES[k][i]}". Цена: ${costText(masterpieceCost(k, i))}.</p>`;

const stepBlock = (k, i, m) => {
  const need = stepPoints(m),
    blocks = masterpieceBlocks(k, i);
  return `<div><h3>Шедевр поднимет ремесло до ${m.to} уровня</h3>
    <p>Откроет: ${stepGain(m)}.</p>
    ${pieceBlock(k, i, m)}
    ${blocks.length ? `<ul class="pf-blocks">${blocks.map(b => `<li>${b}</li>`).join('')}</ul>` : ''}
    </div><div class="pbtn">
      <button class="btn main" data-mp="${i}" ${blocks.length ? 'disabled' : ''}>${hasMasterpiece(k, m) ? 'Вернуть уровень' : 'Создать шедевр'}${need ? `: ${need} ${plural(need, 'очко', 'очка', 'очков')}` : ', без очков'}</button>`;
};

/* Следующая ступень выбранного ремесла */
export const craftCard = () => {
  const k = state.ps,
    s = state.prof[k],
    m = nextMasterpiece(k),
    canBack = s.lv > 10 && state.res.gold >= RETURN_PRICE;
  return `${m ? stepBlock(k, state.bs[k], m) : '<div><h3>Вершина ремесла</h3><p>Все шедевры созданы.</p></div><div class="pbtn">'}<button class="btn" data-back="1" ${canBack ? '' : 'disabled'}>Вернуть очки: ${RETURN_PRICE} золота</button>
    </div>`;
};
