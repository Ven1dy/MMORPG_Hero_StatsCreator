/**
 * Итог ремесла: что каждая ветка дает вещам с учетом рангов и выбора на развилках.
 */
import { BRANCHES, BRANCH_MAX_RANK, TECHNIQUES } from '../data/branches.js';
import { state } from '../state.js';
import { branchBonus, forkOptions, forkPick, openForks } from './branches.js';
import { openedQualities } from './craft.js';

/* По каждой ветке: q - лучшая редкость, res, salvage и spread - как в branchBonus, style - вариант развилки
   третьего ранга, technique - именной прием, waits - сколько взятых развилок ждут выбора */
export const craftSummary = k =>
  BRANCHES[k].map((_, i) => ({
    ...branchBonus(k, i),
    q: openedQualities(state.prof[k].lv, state.br[k][i]).at(-1),
    style: forkOptions(k, 3)[forkPick(k, i, 3)],
    technique: state.br[k][i] === BRANCH_MAX_RANK ? TECHNIQUES[k][i] : undefined,
    waits: openForks(k, i).length,
  }));
