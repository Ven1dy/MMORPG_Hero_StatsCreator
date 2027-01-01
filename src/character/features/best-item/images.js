/**
 * Вещь из совета: рисунок и ячейка с карточкой при наведении.
 */
import { slotTitle } from './labels.js';
import { companionImage, slotImage, weaponImage } from '../../ui/item-image.js';
import { itemCell, itemPicture } from '../../../items/cell.js';

/* Рисунок вещи слота при выборе x */
export const imageOf = ({ c, q, uniqueWeapon }, slot, x) =>
  slot in x.co
    ? companionImage(slot, x.co[slot], q[slot])
    : slot === 'weapon' && uniqueWeapon && x.wp >= 0
      ? weaponImage(c, x.wp)
      : slotImage(slot, q[slot], c);

/* Рисунок именной вещи из списка, который оценка не считает */
export const blindImage = (model, x) => (x.type === 'wp' ? weaponImage(model.c, x.to) : imageOf(model, x.slot, model.start));

/* code - вещь в ответе: one:номер, blind:номер или set:слот, по нему карточку собирает tip.js */
export const adviceCell = ({ q, build }, slot, src, code) =>
  itemCell({
    q: q[slot],
    pic: itemPicture(src),
    level: build.lv,
    attrs: `type="button" aria-label="Карточка вещи: ${slotTitle(slot)}" data-tip="advice:${code}"`,
  });
