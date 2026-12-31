/**
 * Карточка ремесла: шедевр на следующую ступень и возврат очков.
 */
import { plural } from '../../../core/text.js';
import { BRANCHES } from '../../data/branches.js';
import { UNLOCK_LEVEL } from '../../data/craft-costs.js';
import { ITEMS } from '../../data/items.js';
import { CRAFTS } from '../../data/professions.js';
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
import { answer, state } from '../../state.js';
import { itemIcon } from '../../ui/icon.js';

/* Что даст ступень: звание и редкости */
const stepGain = m => {
  const open = QUALITY.filter((_, q) => UNLOCK_LEVEL[q] > m.from && UNLOCK_LEVEL[q] <= m.to).map(x => x.n),
    title = titleOf(m.to);
  return [title !== titleOf(m.from) ? `звание "${title.n}"` : '', open.length ? `${open.length > 1 ? 'редкости' : 'редкость'} ${open.join(', ')}` : '']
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
    <p>Шедевр: ${ITEMS[masterpieceKind(k, i)].n.toLowerCase()}, ${QUALITY[m.q].n}, ${m.l} уровень. Ветка "${BRANCHES[k][i]}".<br>Цена: ${costText(masterpieceCost(k, i))}.</p>`;

const stepBlock = (k, i, m) => {
  const need = stepPoints(m),
    blocks = masterpieceBlocks(k, i);
  return `<p>Уровень ${m.to} дает: ${stepGain(m)}.</p>
    ${pieceBlock(k, i, m)}
    ${blocks.length ? `<ul class="pf-blocks">${blocks.map(b => `<li>${b}</li>`).join('')}</ul>` : ''}
    <div class="pbtn">
      <button class="btn main" data-mp="${i}" ${blocks.length ? 'disabled' : ''}>${hasMasterpiece(k, m) ? 'Вернуть' : 'Создать шедевр:'} уровень ${m.to}${need ? ` за ${need} ${plural(need, 'очко', 'очка', 'очков')}` : ', без очков'}</button>`;
};

/* Карточка выбранного ремесла */
export const craftCard = () => {
  const k = state.ps,
    p = CRAFTS[k],
    s = state.prof[k],
    m = nextMasterpiece(k),
    paid = answer('resp') === 1,
    canBack = s.lv > 10 && (!paid || state.res.gold >= 500);
  return `<header style="--c:${p.c}">
      <i class="ra ra-${p.i}"></i>
      <div>
        <h3>${p.n}: ${s.lv} уровень</h3>
        <p class="small">${p.d}</p>
      </div>
    </header>
    ${m ? stepBlock(k, state.bs[k], m) : '<p>Вершина ремесла: все шедевры созданы.</p><div class="pbtn">'}<button class="btn" data-back="1" ${canBack ? '' : 'disabled'}>Вернуть очки${paid ? ': 500 золота' : ''}</button>
    </div>`;
};
