/**
 * Ступень эффектов арены: размер карт теней, проба тени на полу, тень от огня, число частиц.
 */
import { dropFireShadow, makeFireShadow, warmFire } from './fire-shadow.js';
import { tuneFloor } from './floor.js';
import { sizeShadow } from './lights.js';
import { fitArena } from './size.js';
import { thinAir } from './themes/build.js';
import { graphics } from '../../core/graphics.js';
import { limitDetail } from '../render/pace.js';

/* Доля частиц в воздухе */
const AIR = [0.35, 0.7, 1];

/* Привести арену к выбранной графике */
export function tuneArena(stage) {
  const g = graphics();
  stage.effects = g.effects;
  stage.detail = limitDetail(stage.detail, g);
  sizeShadow(stage, g.effects);
  tuneFloor(stage, g.effects);
  if (stage.room) thinAir(stage.room.hall, AIR[g.effects]);
  if (g.effects < 2) dropFireShadow(stage);
  else if (!stage.fire) {
    stage.fire = makeFireShadow();
    warmFire(stage);
  }
  fitArena(stage);
}
