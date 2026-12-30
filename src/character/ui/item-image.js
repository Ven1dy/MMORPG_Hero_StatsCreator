/**
 * Рисунки слотов и вещей.
 */
import { COMPANIONS } from '../data/companions.js';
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

/* Рисунок вещи: у питомцев и скакунов свой портрет, у остальных рисунок слота */
export const itemImage = it =>
  COMPANIONS[it.s] && it.s !== 'wings' && it.s !== 'spirit' ? `img/character/p-${it.co[1]}.webp` : slotImage(it.s);
