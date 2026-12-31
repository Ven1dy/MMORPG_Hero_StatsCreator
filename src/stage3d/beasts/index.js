/**
 * Звери: питомцы и скакуны. Ключ - имя из данных спутников.
 */
import { bear } from './bear.js';
import { fox } from './fox.js';
import { griffin } from './griffin.js';
import { hawk } from './hawk.js';
import { horse } from './horse.js';
import { pegasus } from './pegasus.js';
import { stag } from './stag.js';
import { unicorn } from './unicorn.js';
import { wolf } from './wolf.js';
import { wyvern } from './wyvern.js';

/* Каждый: генератор f(g, k), который кладет зверя в группу g. k - материалы качества из forge/tiers.js.
   Лапы на y = 0, морда к +z, высота в единицах сцены: герой 4,2. g.userData.tick - движения */
const STEPS = {
  'wolf-howl': wolf,
  'hawk-emblem': hawk,
  fox,
  'polar-bear': bear,
  wyvern,
  'horse-head': horse,
  'griffin-symbol': griffin,
  unicorn,
  'stag-head': stag,
  pegasus,
};

/* Построить зверя целиком: BEASTS[имя](g, k) */
export const BEASTS = Object.fromEntries(
  Object.entries(STEPS).map(([name, steps]) => [
    name,
    (g, k) => {
      for (const _ of steps(g, k));
    },
  ]),
);

/* То же по частям: rest() ждет между ними, чтобы страница успела нарисовать кадр */
export async function growBeast(name, g, k, rest) {
  for (const _ of STEPS[name](g, k)) await rest();
}
