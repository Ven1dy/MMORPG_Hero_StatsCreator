/**
 * Имя, цвета и облик бойца.
 */
import { CLASSES } from '../../character/data/classes.js';
import { QUALITY } from '../../character/data/quality.js';
import { SETS } from '../../character/data/sets.js';
import { WEAPONS } from '../../character/data/weapons.js';
import { DEFAULT_COMPANIONS } from '../data/companions.js';
import { isFighterEndgame, levelQuality } from '../rules/fighter.js';
import { duel } from '../state.js';

export const fighterName = i => CLASSES[duel.f[i].c].n + (duel.f[0].c === duel.f[1].c ? ' ' + (i + 1) : '');

/* Цвет оружия, цвет бойца */
export const weaponColor = f =>
  isFighterEndgame(f) && f.wp >= 0 ? WEAPONS[f.c][f.wp][1] : QUALITY[levelQuality(f)[1]][1];

export const fighterColor = f =>
  isFighterEndgame(f) && f.kd >= 0 && f.kd !== 'n' && f.kd !== 'b' ? SETS[f.c][+f.kd][3] : CLASSES[f.c].c;

/* Как боец выглядит: набор для 3D-сцены */
export function fighterVisual(f) {
  const X = CLASSES[f.c],
    q = levelQuality(f)[1],
    e = isFighterEndgame(f),
    k = f.kd;
  let l = q < 3 ? 0 : 1,
    ck = q < 3 ? null : X.cloak[0];
  if (q >= 6) {
    if (e && k !== 'n' && k !== 'b') {
      l = 2 + +k;
      ck = X.cloak[1 + +k];
    } else if (e && k === 'b') {
      l = 3;
      ck = X.cloak[2];
    }
  }
  return {
    cls: f.c,
    look: X.looks[l],
    cloak: q >= 3 ? ck || X.cloak[0] : null,
    wings: q >= 1 ? { k: DEFAULT_COMPANIONS[f.c].wings, q } : null,
    weapon: { i: e && f.wp >= 0 ? f.wp : 0, c: weaponColor(f), q },
    shield: f.c === 'w' ? (e ? fighterColor(f) : QUALITY[q][1]) : null,
    color: fighterColor(f),
    q,
  };
}
