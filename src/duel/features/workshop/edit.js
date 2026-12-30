/**
 * Правка чисел: что пересчитать после изменения.
 */
import { FIELD_BY_ID } from '../../../balance/fields.js';
import { overrideCount, setField } from '../../../balance/overrides.js';
import { $ } from '../../../core/dom.js';
import { clearArena } from '../arena/playback.js';
import { markMapStale } from '../balance-map/run.js';
import { renderFighters } from '../fighters/view.js';
import { renderRulebook } from '../rulebook/view.js';
import { dropResult, runTests } from '../tests/run.js';
import { inputValue, updateRow } from './field-row.js';
import { duel } from '../../state.js';

export const workshop = {
  /* Отложенная перерисовка после правки */
  redrawTimer: 0,
  /* Правки до сброса, чтобы сброс можно было отменить */
  undoOverrides: null,
};

/* Число поменялось: старые результаты больше не верны */
export function onFieldsChanged() {
  $('wmsg').textContent = '';
  if (overrideCount() && workshop.undoOverrides) {
    workshop.undoOverrides = null;
    $('wzero').firstChild.textContent = 'Вернуть все исходные';
  }
  markMapStale();
  clearTimeout(workshop.redrawTimer);
  dropResult();
  workshop.redrawTimer = setTimeout(() => {
    workshop.redrawTimer = 0;
    renderFighters();
    renderRulebook();
    clearArena();
    if (duel.live) runTests();
  }, 180);
}

/* typed - число набирают руками, поле ввода не переписывать */
export function editField(id, v, typed) {
  const p = FIELD_BY_ID[id];
  if (v === '' || v == null || (!p.o && !Number.isFinite(+v))) return;
  setField(id, v);
  const i = $('r-' + id);
  if (i && !typed) i.value = p.o ? p.get() : inputValue(p.get());
  updateRow(p);
  onFieldsChanged();
}

/* Сдвиг на шаг кнопкой */
export const nudgeField = (id, d) => {
  const p = FIELD_BY_ID[id];
  editField(id, Math.round((p.get() + d * (p.int ? 1 : p.st)) * 1e4) / 1e4);
};
