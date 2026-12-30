/**
 * Кнопки раздела «Персонаж и слоты».
 */
import { randomInt } from '../../../core/math.js';
import { slotFamily } from '../../data/slots.js';
import { findItem, takeOff, wearItem } from '../../rules/equip.js';
import { kindsOf, makeItem } from '../../rules/make-item.js';
import { state } from '../../state.js';

export const gearActions = {
  gs(v) {
    state.gs = v;
  },
  /* надеть из сумки, снять, примерить случайную */ gw(v) {
    wearItem(findItem(+v), state.gs);
  },
  goff() {
    takeOff(state.gs);
  },
  gtry() {
    const f = slotFamily(state.gs),
      l = kindsOf(f),
      o = state.worn[state.gs],
      a = l.filter(i => i !== o?.t),
      t = a.length ? a[randomInt(0, a.length - 1)] : l[0];
    let q = randomInt(2, 8);
    if (o && q === o.q) q = q > 7 ? 2 : q + 1;
    wearItem(makeItem('dun', state.lv, q, t), state.gs);
  },
};
