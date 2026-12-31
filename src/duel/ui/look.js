/**
 * Имя, цвета и облик бойца.
 */
import { CLASSES } from '../../character/data/classes.js';
import { QUALITY } from '../../character/data/quality.js';
import { SETS } from '../../character/data/sets.js';
import { SET_SLOTS } from '../../character/data/slots.js';
import { WEAPONS } from '../../character/data/weapons.js';
import { ARMOR_SLOTS, BOSS_COLOR } from '../../character/ui/hero-look.js';
import { DEFAULT_COMPANIONS } from '../data/companions.js';
import { isFighterEndgame, levelQuality } from '../rules/fighter.js';
import { duel } from '../state.js';

export const fighterName = i => CLASSES[duel.f[i].c].n + (duel.f[0].c === duel.f[1].c ? ' ' + (i + 1) : '');

/* Цвет оружия, цвет бойца */
export const weaponColor = f =>
  isFighterEndgame(f) && f.wp >= 0 ? WEAPONS[f.c][f.wp][1] : QUALITY[levelQuality(f)[1]][1];

export const fighterColor = f =>
  isFighterEndgame(f) && f.kd >= 0 && f.kd !== 'n' && f.kd !== 'b' ? SETS[f.c][+f.kd][3] : CLASSES[f.c].c;

/* Снимок модели для портрета и до готовности 3D */
export function fighterLook(f) {
  const q = levelQuality(f)[1],
    k = f.kd;
  if (q < 3) return CLASSES[f.c].looks[0];
  const set = q >= 6 && isFighterEndgame(f) && k !== 'n' ? (k === 'b' ? 3 : 2 + +k) : 1;
  return CLASSES[f.c].looks[set];
}

/* Как боец выглядит: набор для 3D-сцены */
export function fighterVisual(f) {
  const q = levelQuality(f)[1],
    e = isFighterEndgame(f),
    set = e && f.kd !== 'n' ? (f.kd === 'b' ? BOSS_COLOR : SETS[f.c][+f.kd]?.[3]) : null;
  return {
    cls: f.c,
    armor: Object.fromEntries(ARMOR_SLOTS.map(s => [s, { q, accent: SET_SLOTS.includes(s) ? set ?? null : null }])),
    wings: q >= 1 ? { k: DEFAULT_COMPANIONS[f.c].wings, q } : null,
    weapon: { i: e && f.wp >= 0 ? f.wp : 0, c: weaponColor(f), q },
    shield: f.c === 'w' ? { c: e ? fighterColor(f) : QUALITY[q][1], q } : null,
    color: fighterColor(f),
    q,
  };
}
