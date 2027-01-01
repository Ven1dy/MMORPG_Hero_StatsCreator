/**
 * Дерево ремесла: три ветки-созвездия, узлы рангов и лимит.
 */
import {
  BRANCHES,
  BRANCH_ICONS,
  BRANCH_MAX_RANK,
  BRANCH_POINT_LIMIT,
  RANK_TASKS,
  TECHNIQUES,
} from '../../data/branches.js';
import { CRAFTS } from '../../data/professions.js';
import { QUALITY } from '../../data/quality.js';
import {
  branchRanksUsed,
  forkOptions,
  forkPick,
  isBranchStuck,
  rankQualities,
  rankText,
} from '../../rules/branches.js';
import { rankBlock } from '../../rules/practice.js';
import { titleOf } from '../../rules/professions.js';
import { state } from '../../state.js';
import { artIcon, itemIcon } from '../../ui/icon.js';
import { qualityGem } from '../../ui/quality-gem.js';

const RANKS = Array.from({ length: BRANCH_MAX_RANK }, (_, i) => i + 1);

/* Место узла в процентах от поля. Крайние ветки зеркальны, средняя почти прямая.
   Ветки сдвинуты влево: справа от узла стоит подпись */
const SWAY = [0, 2, -2, -1, 2, -1, 0];

export const nodePoint = (i, r) => [
  [13, 46, 79][i] + SWAY[r - 1] * [1, 0.5, -1][i],
  78 - (r - 1) * 12,
];

const ROOT = [46, 92];

/* Состояние ранга: взят, следующий, закрыт */
export const nodeState = (k, i, r) => {
  const rank = state.br[k][i];
  if (r <= rank) return 'done';
  return r === rank + 1 && !isBranchStuck(k, i) ? 'next' : 'shut';
};

/* Линии созвездия под узлами */
const branchLines = (k, i) =>
  RANKS.map(r => {
    const [x, y] = nodePoint(i, r),
      [x0, y0] = r > 1 ? nodePoint(i, r - 1) : ROOT,
      path = r > 1 ? `M${x0} ${y0}L${x} ${y}` : `M${x0} ${y0}C${x0} ${y0 - 7} ${x} ${y0} ${x} ${y}`;
    return `<path class="${nodeState(k, i, r)}" d="${path}"/>`;
  }).join('');

/* Развилка: две половины, горит выбранная */
const forkNode = (k, i, r, look) => {
  const pick = forkPick(k, i, r);
  return `<div class="pf-fork ${look}${look === 'done' && pick < 0 ? ' ask' : ''}">
      ${forkOptions(k, r)
        .map(
          (o, n) =>
            `<button class="pf-node pf-half ${pick === n ? 'on' : ''}" data-node="${i}-${r}-${n}" aria-pressed="${pick === n}" aria-label="${BRANCHES[k][i]}, ранг ${r}: ${o.n}. ${o.t}"><i class="ra ra-${o.i}"></i></button>`,
        )
        .join('')}
    </div>`;
};

/* Узел редкости или вершина ветки */
const gemNode = (k, i, r, look) => {
  const top = r === BRANCH_MAX_RANK,
    q = rankQualities(r).at(-1);
  return `<button class="pf-node ${top ? 'pf-crown' : 'pf-gem'} ${look}" style="--c:${QUALITY[q].c}" data-node="${i}-${r}" aria-label="${BRANCHES[k][i]}, ранг ${r}: ${rankText(k, i, r)}">${top ? `<i class="ra ra-${TECHNIQUES[k][i].i}"></i>` : qualityGem(q)}</button>`;
};

const nodeLabel = (k, i, r) => {
  if (r === BRANCH_MAX_RANK) return TECHNIQUES[k][i].n;
  const o = forkOptions(k, r);
  if (!o) return QUALITY[rankQualities(r)[0]].n;
  const pick = forkPick(k, i, r);
  return pick < 0 ? (state.br[k][i] >= r ? 'Выбери бонус' : 'Развилка') : o[pick].n;
};

const treeNode = (k, i, r) => {
  const [x, y] = nodePoint(i, r),
    look = nodeState(k, i, r),
    part = look === 'next' ? Math.round((state.bx[k][i] / RANK_TASKS[r - 1].n) * 100) : 0;
  return `<div class="pf-spot ${look}${look !== 'done' && !rankBlock(k, i, r) ? ' can' : ''}" data-spot="${i}-${r}" style="left:${x}%;top:${y}%;--part:${part}%">
      ${forkOptions(k, r) ? forkNode(k, i, r, look) : gemNode(k, i, r, look)}<small>${nodeLabel(k, i, r)}</small>
    </div>`;
};

/* Заголовки веток и сколько рангов ремесла занято */
const branchHeads = k => `<div class="pf-limit"><span>Рангов ${branchRanksUsed(k)} из ${BRANCH_POINT_LIMIT}</span><span class="pf-pips" aria-hidden="true">${Array.from({ length: BRANCH_POINT_LIMIT }, (_, j) => `<i class="${j < branchRanksUsed(k) ? 'on' : ''}"></i>`).join('')}</span></div>
    <div class="pf-heads">
      ${BRANCHES[k].map((n, i) => `<div><button data-br="${i}" aria-pressed="${i === state.bs[k]}">${itemIcon(BRANCH_ICONS[k][i], 6)}<span>${n}<small>ранг ${state.br[k][i]} из ${BRANCH_MAX_RANK}</small></span></button>${state.br[k][i] || state.bx[k][i] ? `<button class="pf-reset" data-brz="${i}" title="Сбросить ветку" aria-label="Сбросить ветку: ${n}"><i class="ra ra-cycle"></i></button>` : ''}</div>`).join('')}
    </div>`;

/* Все дерево выбранного ремесла */
export const craftTree = () => {
  const k = state.ps,
    p = CRAFTS[k];
  return `${branchHeads(k)}
    <div class="pf-field">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${BRANCHES[k].map((_, i) => branchLines(k, i)).join('')}</svg>
      ${BRANCHES[k].map((_, i) => RANKS.map(r => treeNode(k, i, r)).join('')).join('')}
      <div class="pf-root" style="left:${ROOT[0]}%;top:${ROOT[1]}%">${artIcon(p.art, titleOf(state.prof[k].lv).q)}</div>
    </div>`;
};
