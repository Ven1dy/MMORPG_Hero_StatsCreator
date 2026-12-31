/**
 * Ранги веток ремесла: задания, лимит, развилки и бонусы.
 */
import {
  BASE_SPREAD,
  BRANCHES,
  BRANCH_MAX_RANK,
  BRANCH_POINT_LIMIT,
  FORKS,
  NEW_KIND_WORTH,
  RANK_TASKS,
  TECHNIQUES,
  WEAPON_BRANCH,
} from '../data/branches.js';
import { RANK_REQUIRED } from '../data/craft-costs.js';
import { ITEMS } from '../data/items.js';
import { QUALITY } from '../data/quality.js';
import { addLog } from '../log.js';
import { state } from '../state.js';

export const branchOf = (T, w) => (T.k === 1 ? (w ?? 2) : (T.b ?? WEAPON_BRANCH[T.n]));

export const branchRanksUsed = k => state.br[k].reduce((a, b) => a + b, 0);

/* Качества, которые открывает ранг */
export const rankQualities = r => QUALITY.map((_, q) => q).filter(q => RANK_REQUIRED[q] === r);

/* Развилка. Ключ выбора: ремесло-ветка-ранг */
export const forkOptions = (k, r) => FORKS[r]?.[k];

const forkKey = (k, i, r) => `${k}-${i}-${r}`;

/* Номер выбранного варианта или -1: ранг не взят или выбора еще нет */
export const forkPick = (k, i, r) => {
  const o = state.pk[forkKey(k, i, r)];
  return state.br[k][i] >= r && forkOptions(k, r)?.[o] ? o : -1;
};

/* Выбрать вариант. Возвращает false, если ранг еще не взят */
export const pickFork = (k, i, r, o) => {
  if (state.br[k][i] < r || !forkOptions(k, r)?.[o]) return false;
  state.pk[forkKey(k, i, r)] = o;
  return true;
};

/* Взятые развилки, на которых выбор еще не сделан */
export const openForks = (k, i) =>
  Object.keys(FORKS)
    .map(Number)
    .filter(r => state.br[k][i] >= r && forkPick(k, i, r) < 0);

/* Действие всех выбранных вариантов ветки на крафт и разбор */
export const branchBonus = (k, i) =>
  Object.keys(FORKS).reduce(
    (sum, r) => {
      const { res, salvage, r: spread } = forkOptions(k, r)[forkPick(k, i, +r)] ?? {};
      return { res: res ?? sum.res, salvage: salvage ?? sum.salvage, spread: spread ?? sum.spread };
    },
    { res: 1, salvage: 0.3, spread: BASE_SPREAD },
  );

/* Что дает ранг, одной строкой */
export const rankText = (k, i, r) => {
  if (forkOptions(k, r)) return 'выбор одного бонуса из двух';
  const open = `открывает ${rankQualities(r)
    .map(q => QUALITY[q].n)
    .join(' и ')}`;
  return r === BRANCH_MAX_RANK ? `${open}, прием "${TECHNIQUES[k][i].n}"` : open;
};

/* Лишние ранги старых сохранений снимаются с самой слабой ветки */
export const trimBranches = () =>
  state.br.forEach(b => {
    while (b.reduce((x, y) => x + y) > BRANCH_POINT_LIMIT) b[b.indexOf(Math.min(...b.filter(Boolean)))]--;
  });

/* Ветка не растет: ремесло уперлось в лимит */
export const isBranchStuck = (k, i) => branchRanksUsed(k) >= BRANCH_POINT_LIMIT && state.br[k][i] < BRANCH_MAX_RANK;

/* Задание следующего ранга. У полной ветки его нет */
export const branchTask = (k, i) => (isBranchStuck(k, i) ? undefined : RANK_TASKS[state.br[k][i]]);

/* Вещь не слишком низкая для ремесла */
export const isRelevantLevel = (l, p) => l >= p.lv - 10;

/* Запись в книге мастера: вид вещи, вес брони и редкость */
export const bookKey = it => `${it.t}-${ITEMS[it.t].k === 1 ? it.w : ''}-${it.q}`;

/* За сколько вещей задание засчитает эту: 0, 1 или 3, если такой в книге еще нет */
export const itemWorth = it => {
  const T = ITEMS[it.t],
    task = T.k < 3 && branchTask(T.k, branchOf(T, it.w));
  if (!task || it.q < task.q || !isRelevantLevel(it.l, state.prof[T.k])) return 0;
  return state.bk[bookKey(it)] ? 1 : NEW_KIND_WORTH;
};

/* Засчитать созданную вещь. Остаток сверх задания не переносится: у следующего ранга своя редкость */
export function countItem(it) {
  const n = itemWorth(it);
  if (!n) return;
  const k = ITEMS[it.t].k,
    i = branchOf(ITEMS[it.t], it.w),
    task = branchTask(k, i);
  state.bk[bookKey(it)] = 1;
  state.bx[k][i] += n;
  if (state.bx[k][i] < task.n) return;
  state.bx[k][i] = 0;
  const r = ++state.br[k][i];
  addLog(`${BRANCHES[k][i]}: ранг ${r} из ${BRANCH_MAX_RANK}, ${rankText(k, i, r)}`);
}

/* Записи книги мастера, которые относятся к ветке */
export const branchBook = (k, i) =>
  Object.keys(state.bk).filter(key => {
    const [t, w] = key.split('-'),
      T = ITEMS[t];
    return T.k === k && branchOf(T, +w) === i;
  });

/* Забыть ветку: ранги, задание, книгу и выбор на развилках */
export function resetBranch(k, i) {
  state.br[k][i] = 0;
  state.bx[k][i] = 0;
  for (const key of branchBook(k, i)) delete state.bk[key];
  for (const r in FORKS) delete state.pk[forkKey(k, i, r)];
}

/* Ранг ветки, к которой относится вид вещи */
export const branchRank = (t, w) => state.br[ITEMS[t].k][branchOf(ITEMS[t], w)];
