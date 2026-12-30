/**
 * События строк с числами: кнопки минус и плюс, удержание, ввод, возврат.
 */
import { FIELD_BY_ID } from '../../../balance/fields.js';
import { $ } from '../../../core/dom.js';
import { editField, nudgeField } from './edit.js';
import { inputValue } from './field-row.js';
import { renderWorkshop } from './view.js';
import { duel } from '../../state.js';

/* Кнопка удерживается: число бежит */
export let hold = 0;

export const stopHold = () => {
  clearTimeout(hold);
  clearInterval(hold);
  hold = 0;
};

export function bindFields() {
  $('wgrid2').addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-s]');
    if (!b || e.button) return;
    const [id, d] = b.dataset.s.split(':');
    stopHold();
    hold = setTimeout(() => {
      hold = setInterval(() => nudgeField(id, +d), 70);
    }, 420);
  });
  for (const t of ['pointerup', 'pointercancel', 'blur']) addEventListener(t, stopHold);
  $('wgrid2').addEventListener('click', e => {
    const b = e.target.closest('[data-s],[data-reset]');
    if (!b) return;
    stopHold();
    if (b.dataset.s) {
      const [id, d] = b.dataset.s.split(':');
      nudgeField(id, +d);
    } else {
      const id = b.dataset.reset;
      editField(id, FIELD_BY_ID[id].def);
      if (duel.tab === 'chg' && !$('wq').value) renderWorkshop();
    }
  });
  $('wgrid2').addEventListener('input', e => {
    const i = e.target;
    if (i.dataset.v) editField(i.dataset.v, i.value, 1);
  });
  $('wgrid2').addEventListener('change', e => {
    const i = e.target;
    if (i.dataset.v) {
      const p = FIELD_BY_ID[i.dataset.v];
      i.value = p.o ? p.get() : inputValue(p.get());
    }
  });
}
