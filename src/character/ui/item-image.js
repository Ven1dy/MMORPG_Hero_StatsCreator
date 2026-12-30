/**
 * Рисунки слотов и вещей.
 */
import { SLOT_BY_ID } from '../data/slots.js';
import { hero } from '../state.js';

export const slotImage = (s, c = hero.cls) =>
  s === 'weapon'
    ? c === 'w'
      ? 'img/planner/s-sword.webp'
      : c === 'a'
        ? 'img/character/i-bow.webp'
        : 'img/character/i-staff.webp'
    : `img/planner/s-${SLOT_BY_ID[s][4]}.webp`;

const WEAPON_ICON = { w: 'sword', a: 'bow', m: 'staff' };

/* Рисунок вещи ее качества. У питомцев и скакунов портрет: по нему виден вид */
export const itemImage = it =>
  it.s === 'pet' || it.s === 'mount'
    ? `img/character/p-${it.co[1]}.webp`
    : `img/gear/icon/${it.s === 'weapon' ? WEAPON_ICON[it.c] : SLOT_BY_ID[it.s][4]}-${it.q}.webp`;
