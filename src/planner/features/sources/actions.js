/**
 * Кнопки раздела «Источники».
 */
import { $ } from '../../../core/dom.js';
import { state } from '../../state.js';
import { chooseBoss } from './bosses.js';

export const sourceActions = {
  src(v) {
    state.src = v;
  },
  foe(v) {
    chooseBoss(+v);
  },
  try() {
    $('sim').scrollIntoView();
    return false;
  },
};
