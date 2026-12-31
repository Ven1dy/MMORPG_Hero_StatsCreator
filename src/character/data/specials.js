/**
 * Особые свойства: по одному на щит, пояс, плащ, рюкзак, амулет, серьги и кольца.
 * n - имя, d - текст с меткой {v}, v - число на Mythic и на Celestial, st - шаг округления,
 * x - постоянные числа из текста, off - в бою один на один не действует.
 * id менять нельзя: по нему свойство лежит в сборках и ссылках.
 */
import { ARMOR_SPECIALS } from './specials-armor.js';
import { JEWELRY_SPECIALS } from './specials-jewelry.js';

/* Качество, с которого вещь получает особое свойство */
export const SPECIAL_QUALITY = 7;

/* Семейство слота -> свойства. Серьги ear1 и ear2 - одно семейство ear, кольца - ring */
export const SPECIALS = { ...ARMOR_SPECIALS, ...JEWELRY_SPECIALS };

export const SPECIAL_BY_ID = Object.fromEntries(
  Object.values(SPECIALS)
    .flat()
    .map(x => [x.id, x]),
);
