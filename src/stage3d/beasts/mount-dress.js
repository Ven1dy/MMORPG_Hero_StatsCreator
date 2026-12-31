/**
 * Полный набор снаряжения лошади по качеству: общее для коня, единорога и пегаса.
 */
import { champron, crestSpikes, crupper, peytral } from './mount-armor.js';
import { paintsOf } from './mount-bag.js';
import { breastStrap, bridle, saddle } from './mount-tack.js';

/* o: at - место головы, crest - верх шеи, face, chest, croup, seat, reins - размеры частей; false - части нет */
export function dress(bag, f, k, { at, crest, face = {}, chest = {}, croup = {}, seat = {}, straps = {}, reins = {} }) {
  const q = paintsOf(k);
  saddle(bag, f, q, k, seat);
  breastStrap(bag, f, q, straps);
  const ray = bridle(bag, f, at, q, reins);
  if (k.g > 0 && face) champron(bag, f, ray, q, k, face);
  if (k.g > 0 && chest) peytral(bag, f, q, k, chest);
  if (k.g > 1 && croup) crupper(bag, f, q, k, croup);
  if (k.g > 2 && crest) crestSpikes(bag, q, crest);
  return q;
}
