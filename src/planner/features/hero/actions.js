/**
 * Кнопки предмета и лестницы качеств.
 */
import { state } from '../../state.js';

/* Действия кнопок: data-имя="значение". false - перерисовка уже сделана или не нужна */
export const heroActions = {
  q(v) {
    state.q = +v;
  },
  kind(v) {
    state.kind = +v;
  },
  /* герой переходит на уровень, где качество открывается */
  golv(v) {
    state.lv = +v;
  },
};
