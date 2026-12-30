/**
 * Ветки ремесла в карточке: ранги, бонусы, открытые редкости.
 */
import { BRANCHES, BRANCH_ICONS, BRANCH_MAX_RANK, BRANCH_PERKS } from '../../data/branches.js';
import { RANK_REQUIRED, UNLOCK_LEVEL } from '../../data/craft-costs.js';
import { QUALITY } from '../../data/quality.js';
import { BRANCH_POINT_LIMIT, branchRanksUsed, isBranchStuck, rankCost } from '../../rules/branches.js';
import { multiplierText } from '../../rules/craft.js';
import { answer, state } from '../../state.js';
import { itemIcon } from '../../ui/icon.js';

/* Ветки ремесла с рангами */
export const branchList = p => {
  const k = p.k,
    bs = state.bs[k];
  return `<div class="baghead" style="margin-top:22px">
      <h3>Ветки</h3>
      <span class="small">${answer('lim') ? `Рангов ${branchRanksUsed(k)} из ${BRANCH_POINT_LIMIT}` : 'Растут от крафта своих вещей'}</span>
    </div>
    <div class="brs" style="--c:${p.c}">
      ${BRANCHES[k]
        .map(
          (n, i) => `<div class="br">
              <button data-br="${i}" aria-pressed="${i === bs}">${itemIcon(BRANCH_ICONS[k][i])}<span>${n}<small>${state.br[k][i] >= BRANCH_MAX_RANK ? 'полная ветка' : isBranchStuck(k, i) ? 'лимит рангов' : `до ранга ${state.br[k][i] + 1}: ${rankCost(state.br[k][i]) - state.bx[k][i]} опыта`}</small></span></button><span class="pips" role="img" aria-label="${state.br[k][i]} из ${BRANCH_MAX_RANK}">${Array.from({ length: BRANCH_MAX_RANK }, (_, j) => `<i class="${j < state.br[k][i] ? 'on' : ''}"></i>`).join('')}</span><button class="pm" data-bu="${i}" aria-label="Скрафтить 5 вещей: ${n}" ${state.br[k][i] >= BRANCH_MAX_RANK || isBranchStuck(k, i) ? 'disabled' : ''}>+5 крафтов</button>
            </div>`,
        )
        .join('')}
    </div>`;
};

export const perkList = p => {
  const k = p.k,
    bs = state.bs[k],
    rk = state.br[k][bs];
  return `<p style="margin-top:16px">
      <b>Ранги ветки: ${BRANCHES[k][bs].toLowerCase()}</b>
    </p>
    <ol class="perks" style="--c:${p.c}">
      ${BRANCH_PERKS.map((t, i) => `<li class="${i < rk ? 'on' : ''}"><b>${i + 1}</b>${t[0].toUpperCase() + t.slice(1)}</li>`).join('')}
    </ol>`;
};

/* Какие редкости открыты в выбранной ветке */
export const rarityList = (p, s) => {
  const k = p.k,
    rk = state.br[k][state.bs[k]];
  return `<p style="margin-top:16px">
      <b>Редкости этой ветки</b>. Справа цена относительно Common</p>
    <div class="odds dl">
      ${QUALITY.map((x, q) =>
        q > 2
          ? `<div style="--c:${x.c}">
              <span class="qt">${x.n}</span><u><span style="width:${Math.min(1, s.lv / UNLOCK_LEVEL[q], RANK_REQUIRED[q] ? rk / RANK_REQUIRED[q] : 1) * 100}%"></span></u><span>${s.lv < UNLOCK_LEVEL[q] ? 'с ' + UNLOCK_LEVEL[q] : rk < RANK_REQUIRED[q] ? 'ранг ' + RANK_REQUIRED[q] : 'открыто'}</span><span class="small">${multiplierText(q)}</span>
            </div>`
          : '',
      ).join('')}
    </div>
    <p class="small" style="margin-top:8px">Mythic и Ancient требуют еще Ядро данжа, Divine и Celestial - Ядро и Сердце босса.</p>`;
};
