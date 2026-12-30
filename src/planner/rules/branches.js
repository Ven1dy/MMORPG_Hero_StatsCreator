/**
 * Ранги веток ремесла: опыт, лимит, бонус.
 */
import { BRANCHES, BRANCH_MAX_RANK, BRANCH_PERKS, WEAPON_BRANCH } from '../data/branches.js';
import { ITEMS } from '../data/items.js';
import { addLog } from '../log.js';
import { answer, state } from '../state.js';

export const branchOf = (T, w) => (T.k === 1 ? (w ?? 2) : (T.b ?? WEAPON_BRANCH[T.n]));

/* опыт ветки зависит от уровня и редкости вещи; ранги стоят 100, 200 ... 700, всего 2800 */
export const BRANCH_POINT_LIMIT = 10;

export const rankCost = n => 100 * (n + 1);

export const craftXp = (l, q) => Math.round(l * (1 + q * 0.2));

export const branchRanksUsed = k => state.br[k].reduce((a, b) => a + b, 0);

/* Снять ранг с самой слабой ветки, кроме skip. Возвращает ее номер */
export const dropLowestRank = (b, skip) => {
  let m = -1;
  b.forEach((v, i) => {
    if (i !== skip && v && (m < 0 || v < b[m])) m = i;
  });
  if (m >= 0) b[m]--;
  return m;
};

/* Включили лимит: лишние ранги снимаются */
export const trimBranches = () => {
  if (answer('lim'))
    state.br.forEach(b => {
      while (b.reduce((x, y) => x + y) > BRANCH_POINT_LIMIT) dropLowestRank(b, -1);
    });
};

/* Ветка не растет: ремесло уперлось в лимит */
export const isBranchStuck = (k, i) =>
  answer('lim') === 1 && branchRanksUsed(k) >= BRANCH_POINT_LIMIT && state.br[k][i] < BRANCH_MAX_RANK;

/* Опыт ветки за крафт */
export function gainBranchXp(k, i, xp) {
  const b = state.br[k],
    x = state.bx[k];
  if (b[i] >= BRANCH_MAX_RANK || isBranchStuck(k, i)) return;
  x[i] += xp;
  while (b[i] < BRANCH_MAX_RANK && x[i] >= rankCost(b[i]) && !isBranchStuck(k, i)) {
    x[i] -= rankCost(b[i]);
    b[i]++;
    const m = answer('lim') === 2 && branchRanksUsed(k) > BRANCH_POINT_LIMIT ? dropLowestRank(b, i) : -1;
    if (m >= 0) x[m] = 0;
    addLog(
      `${BRANCHES[k][i]}: ранг ${b[i]} из ${BRANCH_MAX_RANK}, ${BRANCH_PERKS[b[i] - 1]}${m >= 0 ? `, ${BRANCHES[k][m].toLowerCase()} теряет ранг` : ''}`,
    );
  }
  if (b[i] >= BRANCH_MAX_RANK) x[i] = 0;
}

/* Вещь не слишком низкая для ремесла */
export const isRelevantLevel = (l, p) => l >= p.lv - 10;

/* Ранг ветки, к которой относится вид вещи */
export const branchRank = (t, w) => state.br[ITEMS[t].k][branchOf(ITEMS[t], w)];
