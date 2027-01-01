/**
 * Кнопки слотов вокруг героя: выбрать пустой слот, надеть в него вещь из сумки, примерить случайную.
 */
import { randomInt } from '../../../core/math.js';
import { slotFamily } from '../../data/slots.js';
import { findItem, wearItem } from '../../rules/equip.js';
import { kindsOf, makeItem } from '../../rules/make-item.js';
import { state } from '../../state.js';

/* Вещь встает в выбранный слот, и карточка показывает уже ее */
function wearHere(it) {
  if (wearItem(it, state.gs)) state.sel = it.id;
}

export const slotActions = {
  gs(v) {
    state.gs = v;
    state.sel = null;
  },
  gw(v) {
    wearHere(findItem(+v));
  },
  gtry() {
    const kinds = kindsOf(slotFamily(state.gs));
    wearHere(makeItem('dun', state.lv, randomInt(2, 8), kinds[randomInt(0, kinds.length - 1)]));
  },
};
