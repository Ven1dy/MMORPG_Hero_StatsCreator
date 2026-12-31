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

/* Каждый: f(g, k) кладет зверя в группу g. k - материалы качества из forge/tiers.js.
   Лапы на y = 0, морда к +z, высота в единицах сцены: герой 4,2. g.userData.tick - движения */
export const BEASTS = {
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
