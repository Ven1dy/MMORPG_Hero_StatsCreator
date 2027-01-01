/**
 * Уникальное оружие ячейкой и его карточка при наведении: в добыче мировых боссов на экране «Прогрессия».
 */
import { CLASSES } from '../../data/classes.js';
import { MAX_LEVEL } from '../../data/game.js';
import { SLOT_BY_ID } from '../../data/slots.js';
import { WEAPONS } from '../../data/weapons.js';
import { weaponImage } from '../../ui/item-image.js';
import { cardHead, clickHint, effectBlock } from '../../../items/card.js';
import { itemCell, itemPicture } from '../../../items/cell.js';

/* Качество на рисунках - Mythic, как у вещей с боссов */
const LOOK = 7;

/* c - класс, i - номер оружия */
export const weaponCell = (c, i) =>
  itemCell({
    tag: 'span',
    q: LOOK,
    pic: itemPicture(weaponImage(c, i)),
    level: MAX_LEVEL,
    more: ' im',
    attrs: `data-tip="arm:${c}:${i}" role="img" aria-label="${WEAPONS[c][i][0]}"`,
  });

export const weaponTip = {
  layer: 'item',
  html(code, pinned) {
    const [c, i] = code.split(':'),
      [name, , effect, text, suits] = WEAPONS[c][i];
    return `${cardHead({ pic: itemPicture(weaponImage(c, i)), name, q: LOOK, kind: `${SLOT_BY_ID.weapon[1]}, ${CLASSES[c].n.toLowerCase()}`, level: MAX_LEVEL, pinned })}
      ${effectBlock('Уникальный эффект, любой мировой босс', effect, text)}
      <p class="nosec">Для чего: ${suits}.</p>
      ${pinned ? '' : clickHint}`;
  },
};
