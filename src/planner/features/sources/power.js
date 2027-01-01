/**
 * Сила вещей на уровне героя: число в строке источника и пояснение под таблицей. Меняется вместе с ползунком уровня.
 */
import { $ } from '../../../core/dom.js';
import { SOURCES } from '../../data/sources.js';
import { sourcePowers } from '../../rules/source-power.js';
import { state } from '../../state.js';

const range = x => (x.low === x.high ? x.low : `${x.low}-${x.high}`);

/* Множитель источника из формулы силы */
const FACTOR = { quest: ' × 0,8', mob: ' × 0,8', craft: ' × 1,3' };

const note = (id, x) =>
  x
    ? `На ${state.lv} уровне: сила ${range(x)}, ${x.note}. Сила - это уровень вещи × качество (от 1,0 до 3,0)${FACTOR[id] ?? ''}, формула черновая.`
    : 'Откроется на 50 уровне.';

export function renderSourcePower() {
  const all = sourcePowers(state.lv);
  $('mxlv').textContent = `Сила на ${state.lv}`;
  for (const { id } of SOURCES) {
    const cell = $(`mpow-${id}`);
    cell.textContent = all[id] ? range(all[id]) : 'с 50 ур.';
    cell.classList.toggle('off', !all[id]);
    $(`mnote-${id}`).textContent = note(id, all[id]);
  }
}
