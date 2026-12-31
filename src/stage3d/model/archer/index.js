/**
 * Доспех лучника: собирает детали всех вещей. Каждая вещь строится из своего качества.
 */
import { T } from '../../kit/three.js';
import { buildBelt } from './belt.js';
import { buildBoots } from './boots.js';
import { buildBracers } from './bracers.js';
import { buildCrown } from './crown.js';
import { buildCuirass } from './cuirass.js';
import { buildGloves, moldFists } from './gloves.js';
import { buildHood } from './hood.js';
import { buildJacket } from './jacket.js';
import { buildMantle } from './mantle.js';
import { buildMask } from './mask.js';
import { buildQuiver } from './quiver.js';
import { buildShoulders } from './shoulders.js';
import { buildSkirt, buildTrousers } from './skirt.js';
import { buildSleeves } from './sleeves.js';
import { buildSlot } from './slots.js';

/* Слот -> сборщики деталей (группа, материалы, { glow, extra }). Колчан остается своей группой back */
const SLOTS = {
  head: [buildHood, buildMantle, buildMask, buildCrown],
  shoulders: [buildShoulders],
  chest: [buildJacket, buildSleeves, buildCuirass],
  bracers: [buildBracers],
  hands: [...moldFists, buildGloves],
  belt: [buildBelt],
  legs: [buildSkirt, buildTrousers],
  feet: [buildBoots],
  back: [buildQuiver],
};

/* Строит по детали за шаг, итог - группа доспеха */
export function* buildArcher({ gear, u }) {
  const g = new T.Group(),
    tick = [];
  for (const [slot, builders] of Object.entries(SLOTS)) if (gear[slot]) g.add(yield* buildSlot(slot, builders, gear[slot], u, tick));
  g.userData.tick = tick;
  return g;
}
