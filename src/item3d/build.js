/**
 * Постройка модели вещи по описанию из match.js.
 */
import { BEASTS, suitOf } from './kinds.js';
import { suitModel } from './suit.js';
import { QUALITY } from '../character/data/quality.js';
import { wingsKind } from '../planner/data/hero-models.js';
import { growBeast } from '../stage3d/beasts/index.js';
import { forged } from '../stage3d/forge/forged.js';
import { FRONT, HELD } from '../stage3d/forge/index.js';
import { tier } from '../stage3d/forge/tiers.js';
import { T } from '../stage3d/kit/three.js';
import { breather } from '../stage3d/render/breather.js';
import { buildWeapon } from '../stage3d/weapons/index.js';
import { buildWings } from '../stage3d/wings/index.js';

const FORGE = { ...HELD, ...FRONT };

/* x - поле build из modelAt(), ctx - { uniforms, renderer, gone } от сцены просмотра */
export async function buildModel({ kind, q, i = 0, c = QUALITY[q][1], accent }, ctx) {
  const own = /^([wam])-weapon$/.exec(kind),
    wings = /^wings(\d?)$/.exec(kind);
  if (own) return buildWeapon(ctx.uniforms, own[1], i, c, q);
  if (wings) return buildWings(ctx.uniforms, wings[1] ? +wings[1] : wingsKind(q), q);
  if (suitOf(kind)) return suitModel(kind, q, accent, ctx);
  if (!BEASTS.includes(kind)) return forged(FORGE, kind, q, ctx.uniforms);
  const g = new T.Group();
  await growBeast(kind, g, tier(q), breather());
  return g;
}
