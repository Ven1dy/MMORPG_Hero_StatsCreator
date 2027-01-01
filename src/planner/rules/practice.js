/**
 * Проба ветки без цены: засчитать вещь, закрыть ранг или взять все ранги до нужного.
 */
import { BRANCH_POINT_LIMIT, RANK_TASKS } from '../data/branches.js';
import { branchRanksUsed, branchTask, bookKey, countItem } from './branches.js';
import { openedQualities } from './craft.js';
import { branchKinds } from './masterpiece.js';
import { craftLimit } from './professions.js';
import { state } from '../state.js';

/* Лучшая редкость, открытая ветке */
export const bestQuality = (k, i) => openedQualities(state.prof[k].lv, state.br[k][i]).at(-1);

/* Ветка может выполнять задание: оно есть, и нужная редкость открыта */
export const canPractice = (k, i) => {
  const task = branchTask(k, i);
  return !!task && bestQuality(k, i) >= task.q;
};

/* Одна вещь. Сначала берутся виды, которых в книге еще нет */
export function practiceItem(k, i) {
  if (!canPractice(k, i)) return false;
  const base = { l: craftLimit(state.prof[k]), q: bestQuality(k, i), ...(k === 1 ? { w: i } : {}) },
    items = branchKinds(k, i).map(t => ({ ...base, t }));
  countItem(items.find(it => !state.bk[bookKey(it)]) ?? items[0]);
  return true;
}

/* Вещи до следующего ранга */
export function practiceRank(k, i) {
  const rank = state.br[k][i];
  while (state.br[k][i] === rank && practiceItem(k, i));
}

/* Что мешает взять ранг r, считая ранги перед ним: { limit: true } - рангов ремесла не хватит,
   { rank, q } - для задания ранга rank ремеслу закрыта редкость q. undefined - ничего не мешает */
export function rankBlock(k, i, r) {
  const rank = state.br[k][i];
  if (r > rank && branchRanksUsed(k) + r - rank > BRANCH_POINT_LIMIT) return { limit: true };
  for (let x = rank + 1; x <= r; x++) {
    const { q } = RANK_TASKS[x - 1];
    if (openedQualities(state.prof[k].lv, x - 1).at(-1) < q) return { rank: x, q };
  }
}

/* Взять ранги ветки до r включительно. false, если до него не дойти: тогда ничего не меняется */
export function practiceTo(k, i, r) {
  if (rankBlock(k, i, r)) return false;
  while (state.br[k][i] < r) practiceRank(k, i);
  return true;
}
