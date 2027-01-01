/**
 * Кнопки раздела «Источники».
 */
import { $ } from '../../../core/dom.js';
import { state } from '../../state.js';

export const sourceActions = {
  src(v) {
    state.src = v;
  },
  foe(v) {
    state.foe = +v;
  },
  try() {
    $('sim').scrollIntoView();
    return false;
  },
};
