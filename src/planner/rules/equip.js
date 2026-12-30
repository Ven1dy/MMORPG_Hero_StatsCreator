/**
 * Куда наденется вещь, что при этом снимется, что надето.
 */
import { ITEMS } from '../data/items.js';
import { SLOTS, slotFamily } from '../data/slots.js';
import { addLog } from '../log.js';
import { itemPower } from './power.js';
import { state } from '../state.js';

/* куда наденется вещь и что при этом снимется */
export const wornSlot = it => SLOTS.find(k => state.worn[k]?.id === it.id);

export const placeItem = (it, slot) => {
  const T = ITEMS[it.t],
    ks = SLOTS.filter(k => slotFamily(k) === T.s),
    k =
      slot ??
      ks.find(k => !state.worn[k]) ??
      ks.reduce((a, b) => (itemPower(state.worn[b]) < itemPower(state.worn[a]) ? b : a)),
    out = [k];
  if (T.h2) out.push('off');
  if (T.s === 'off' && state.worn.weapon && ITEMS[state.worn.weapon.t].h2) out.push('weapon');
  return { k, out: out.filter(x => state.worn[x]) };
};

export const wornItems = () => SLOTS.map(k => state.worn[k]).filter(Boolean);

export const findItem = id =>
  state.bag.find(x => x.id === id) || Object.values(state.worn).find(x => x && x.id === id);

export function takeOff(k) {
  if (state.bag.length < 30) {
    state.bag.push(state.worn[k]);
    delete state.worn[k];
  } else addLog('Сумка полная: снять некуда.');
}

/* Надеть вещь. false - снятое некуда положить */
export function wearItem(it, slot) {
  const { k, out } = placeItem(it, slot),
    inb = state.bag.includes(it);
  if (state.bag.length - inb + out.length > 30) {
    addLog('Сумка полная: снятое некуда положить.');
    return false;
  }
  state.bag = state.bag.filter(x => x !== it);
  for (const o of out) {
    state.bag.push(state.worn[o]);
    delete state.worn[o];
  }
  state.worn[k] = it;
  return true;
}
