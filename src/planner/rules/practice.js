/**
 * Проба ветки без цены: засчитать вещь или закрыть ранг.
 */
import { branchTask, bookKey, countItem } from './branches.js';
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
