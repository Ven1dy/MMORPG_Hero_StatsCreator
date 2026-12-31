/**
 * Доспех класса по одной вещи для снимков: постройка общая с окном вещи на сайте.
 */
import { stage } from './shoot.js';
import { SUIT_PIECES, SUIT_PREFIX, suitOf } from '../../../src/item3d/kinds.js';
import { suitModel } from '../../../src/item3d/suit.js';
import { T } from '../../../src/stage3d/kit/three.js';

/* Слот модели героя -> [поворот y, наклон x] на рисунке */
const POSES = {
  head: [-0.5, 0.06],
  shoulders: [-0.2, 0.2],
  chest: [-0.4, 0.06],
  bracers: [-0.35, 0.12],
  hands: [-0.35, 0.12],
  belt: [-0.35, 0.2],
  legs: [-0.4, 0.04],
  feet: [-0.6, 0.25],
  cloak: [Math.PI - 0.35, 0.04],
  back: [Math.PI - 0.6, 0.12],
};

/* Все имена: у воина без приставки, у лучника a-, у мага m- */
export const SUITS = Object.values(SUIT_PREFIX).flatMap(c => Object.keys(SUIT_PIECES).map(k => c + k));

/* [группа вещи, поворот y, наклон x] */
export async function suitPiece(kind, q) {
  const box = new T.Group();
  box.add(
    await suitModel(kind, q, null, {
      uniforms: { t: { value: 3 }, px: { value: 900 } },
      renderer: stage.renderer,
      gone: () => false,
    }),
  );
  return [box, ...POSES[suitOf(kind).slot]];
}
