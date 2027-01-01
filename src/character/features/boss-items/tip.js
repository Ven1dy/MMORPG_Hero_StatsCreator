/**
 * Вещь с боссов ячейкой и ее карточка при наведении: на вкладке «Вещи с боссов» и в таблице источников планировщика.
 */
import { BOSS_ITEMS, BOSS_TRIO } from '../../data/boss-items.js';
import { CLASSES } from '../../data/classes.js';
import { SLOT_BY_ID } from '../../data/slots.js';
import { slotImage } from '../../ui/item-image.js';
import { cardHead, clickHint, effectBlock } from '../../../items/card.js';
import { itemCell, itemPicture } from '../../../items/cell.js';
import { openTab } from '../../../core/tabs.js';
import { hero } from '../../state.js';

/* Качество имморталок на рисунках - Mythic, уровень у всех 50 */
const LOOK = 7;
const LEVEL = 50;

/* Кнопка закрепленной карточки. На герое другого класса и в планировщике эту вещь не надеть */
function wearButton(c, s) {
  if (openTab() !== 'char' || hero.cls !== c) return '';
  const on = hero.by[c].k[s] === 'b';
  return `<div class="acts"><button class="btn${on ? '' : ' main'}" data-c="k:${s}:${on ? '0' : 'b'}">${on ? 'Снять' : 'Надеть'}</button></div>`;
}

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
  solo: true,
  html(code, pinned) {
    const [c, s] = code.split(':'),
      [name, boss, text, trio] = BOSS_ITEMS[c][s];
    return `${cardHead({ pic: itemPicture(slotImage(s, LOOK, c)), name, q: LOOK, kind: `${SLOT_BY_ID[s][1]}, ${CLASSES[c].n.toLowerCase()}`, level: LEVEL, pinned })}
      ${effectBlock(`Уникальный эффект, босс: ${boss}`, '', text)}
      ${trio ? effectBlock('Набор с боссов', BOSS_TRIO[c][0], 'Шлем, перчатки и сапоги вместе дают бонус набора.') : ''}
      ${pinned ? wearButton(c, s) : clickHint}`;
  },
};
