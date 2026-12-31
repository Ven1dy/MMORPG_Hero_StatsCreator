/**
 * Очки ремесел, звание мастера и уровень вещей, которые он создает.
 */
import { CAP_COST, CRAFTS, TITLES } from '../data/professions.js';
import { state } from '../state.js';

/* Сколько очков уже вложено в ремесло */
export const pointsSpent = p => CAP_COST.slice(0, (p.cap - 10) / 10).reduce((a, b) => a + b, 0);

/* Очков вложено в ремесла. Отложенные профессии очков не занимают */
export const pointsUsed = () => CRAFTS.reduce((a, _, i) => a + pointsSpent(state.prof[i]), 0);

/* Звание по уровню ремесла */
export const titleOf = lv => TITLES.findLast(t => t.lv <= lv);

/* Уровень ремесла: 1, 10, 20 ... 50. cap хранится для очков и старых сохранений */
export const setCraftLevel = (k, lv) => {
  state.prof[k] = { lv, cap: Math.max(10, lv) };
};

/* Самый высокий уровень вещи, которую можно создать. Новичок сразу делает вещи до 10 уровня */
export const craftLimit = p => Math.max(10, p.lv);
