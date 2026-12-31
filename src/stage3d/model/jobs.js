/**
 * Долгие задания без three.js: лепка тела и рисунки поверхностей. Выполняются в потоке worker.js, а без него на странице.
 */
import { bootShape, legsShape } from './body-legs.js';
import { headShape, torsoShape } from './body-torso.js';
import { blend } from './sculpt-forms.js';
import { mold } from './sculpt-mold.js';
import { MAKERS } from './textures-makers.js';

const BODY = { torso: torsoShape, legs: legsShape, head: headShape, bootr: () => bootShape('r'), bootl: () => bootShape('l') };

/* Вид задания -> исполнитель. Описание задания и ответ - простые данные: они пересылаются между потоками */
export const JOBS = {
  /* Часть тела по имени -> { pos, nor, index } */
  body: name => BODY[name](),
  /* Список форм без складок -> { pos, nor, index } */
  forms: ({ forms, box, h }) => mold(blend(forms), box, h),
  /* Имя поверхности -> байты текстуры */
  map: name => MAKERS[name](),
};
