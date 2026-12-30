/**
 * Выбор ответа.
 */
import { state } from '../../state.js';

export const questionActions = {
  ans(v) {
    const [q, i] = v.split('-');
    state.ans[q] = +i;
  },
};
