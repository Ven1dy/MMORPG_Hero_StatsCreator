/**
 * Рисунки вещей: снимки 3D-моделей из img/gear/icon и img/hero. Снимает их tools/art/render.mjs.
 */
import { SLOT_BY_ID } from '../data/slots.js';
import { hero, slotQuality } from '../state.js';

/* Доспех воина лежит без приставки: он же показан в планировщике */
const CLASS_PREFIX = { w: '', a: 'a-', m: 'm-' };

const CLASS_LOOK = ['shoulders', 'bracers', 'hands', 'belt', 'legs', 'feet', 'head', 'chest', 'cloak'];

/* Именное оружие 50 уровня крупно, для карточек */
export const weaponImage = (c, i) => `img/hero/weapon-${c}${i}.webp`;

/* Вещь слота s качества q у класса c */
export function slotImage(s, q = slotQuality(s), c = hero.cls) {
  if (s === 'weapon') return `img/gear/icon/${c}-weapon-${q}.webp`;
  return `img/gear/icon/${CLASS_LOOK.includes(s) ? CLASS_PREFIX[c] : ''}${SLOT_BY_ID[s][4]}-${q}.webp`;
}

/* Готовая вещь. by - выбор, с которым она собрана, без него надетая */
export function itemImage(it, by = hero.by[it.c]) {
  return it.s === 'weapon' && it.eg && by.wp >= 0 ? weaponImage(it.c, by.wp) : slotImage(it.s, it.q, it.c);
}
