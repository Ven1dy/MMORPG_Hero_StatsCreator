/**
 * Вещь с боссов ячейкой и ее карточка при наведении: на вкладке «Вещи с боссов» и в таблице источников планировщика.
 */
import { BOSS_ITEMS, BOSS_TRIO } from '../../data/boss-items.js';
import { CLASSES } from '../../data/classes.js';
import { SLOT_BY_ID } from '../../data/slots.js';
import { slotImage } from '../../ui/item-image.js';
import { cardHead, effectBlock } from '../../../items/card.js';
import { itemCell, itemPicture } from '../../../items/cell.js';

/* Качество имморталок на рисунках - Mythic, уровень у всех 50 */
const LOOK = 7;
const LEVEL = 50;

/* c - класс, s - слот */
export const bossCell = (c, s) =>
  itemCell({
    tag: 'span',
    q: LOOK,
    pic: itemPicture(slotImage(s, LOOK, c)),
    level: LEVEL,
    more: BOSS_ITEMS[c][s][3] ? ' st' : ' im',
    attrs: `data-tip="boss:${c}:${s}"`,
  });

export const bossTip = {
  layer: 'item',
  html(code) {
    const [c, s] = code.split(':'),
      [name, boss, text, trio] = BOSS_ITEMS[c][s];
    return `${cardHead({ pic: itemPicture(slotImage(s, LOOK, c)), name, q: LOOK, kind: `${SLOT_BY_ID[s][1]}, ${CLASSES[c].n.toLowerCase()}`, level: LEVEL })}
      ${effectBlock(`Уникальный эффект, босс: ${boss}`, '', text)}
      ${trio ? effectBlock('Набор с боссов', BOSS_TRIO[c][0], 'Шлем, перчатки и сапоги вместе дают бонус набора.') : ''}`;
  },
};
