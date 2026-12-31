/**
 * Вещи для первого запуска и примеры для новых слотов.
 */
import { slotFamily } from './data/slots.js';
import { placeItem } from './rules/equip.js';
import { kindsOf, makeItem } from './rules/make-item.js';
import { fillShowcase } from './rules/masterpiece.js';
import { craftedProps } from './rules/props.js';
import { state } from './state.js';

/* Начальный набор, чтобы сумка и герой не были пустыми */
export function seedItems() {
  [
    ['quest', 20, 0, 5],
    ['mob', 28, 2, 6],
    ['dun', 27, 4, 0],
    ['craft', 26, 5, 11],
    ['quest', 20, 0, 9],
  ].forEach(a => {
    const it = makeItem(...a);
    state.worn[placeItem(it).k] = it;
  });
  [
    ['mob', 15, 0, 8],
    ['mob', 28, 1, 3],
    ['mob', 33, 2, 7],
    ['dun', 28, 3, 5],
    ['dun', 26, 5, 6],
    ['craft', 30, 3, 10],
    ['quest', 10, 0, 1],
  ].forEach(a => state.bag.push(makeItem(...a)));
  state.sel = state.bag[4].id;
  fillShowcase();
  addSlotExamples();
}

/* примеры для слотов из Classic Idle: только в пустые места, один раз */
export function addSlotExamples() {
  for (const it of [...state.bag, ...Object.values(state.worn)])
    if (it) it.p = craftedProps(it);
  if (state.g57) return;
  state.g57 = 1;
  [
    ['cloak', 3],
    ['wings', 5],
    ['shoulders', 2],
    ['bracers', 1],
    ['belt', 1],
    ['legs', 2],
    ['pet', 4],
    ['mount', 3],
    ['spirit', 5],
    ['tal1', 4],
    ['rel1', 3],
    ['charm1', 2],
  ].forEach(([k, q]) => {
    if (!state.worn[k]) state.worn[k] = makeItem('dun', 28, q, kindsOf(slotFamily(k))[0]);
  });
}
