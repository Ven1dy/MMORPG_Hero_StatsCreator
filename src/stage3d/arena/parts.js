/**
 * Вещи бойца на арене: оружие, щит и крылья. Детали с одним материалом сливаются, для теней делается слепок.
 */
import { castPart } from './casters.js';
import { joinStill, movingParts } from './join.js';
import { suitArms } from '../hero/hold-weapon.js';
import { dropString, findString } from '../motion/bow-string.js';
import { skipShadow } from '../render/shadow.js';
import { buildWeapon } from '../weapons/index.js';
import { buildShield } from '../weapons/shield.js';
import { buildWings } from '../wings/index.js';

/* Тетиву и стрелу двигает motion/bow-string.js: они остаются отдельными деталями */
function bowParts(g) {
  const s = findString(g);
  if (!s) return {};
  dropString(s);
  return s;
}

/* Оружие и щит: свет, слияние неподвижных деталей, слепок для теней */
async function finishArms(g, rest) {
  await rest();
  suitArms(g);
  const { mesh, arrow } = bowParts(g),
    moving = movingParts(g, g.userData.tick);
  joinStill(g, o => o === mesh || o === arrow || moving.has(o));
  await rest();
  await castPart(g, { skip: arrow, rest });
  return g;
}

const BUILD = {
  weapon: (stage, x, cls, rest) => finishArms(buildWeapon(stage.uniforms, cls, x.i, x.c, x.q), rest),
  shield: (stage, x, cls, rest) => finishArms(buildShield(x.c, x.q), rest),
  async wings(stage, x, cls, rest) {
    const g = buildWings(stage.uniforms, x.k, x.q);
    g.position.set(0, 2.95, -0.5);
    skipShadow(g);
    await rest();
    /* Половина крыльев поворачивается целиком, поэтому слепок у каждой свой */
    for (const side of g.children) if (side.isGroup) await castPart(side.children[0], { all: true, rest });
    return g;
  },
};

export const PART_NAMES = Object.keys(BUILD);

/* Построить вещи names из облика look. Чего в облике нет, то null. rest - пауза между шагами постройки */
export async function buildParts(stage, look, names, rest) {
  const parts = {};
  for (const k of names) {
    parts[k] = look[k] ? await BUILD[k](stage, look[k], look.cls, rest) : null;
    await rest();
  }
  return parts;
}
