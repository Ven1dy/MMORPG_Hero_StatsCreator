/**
 * Из настроек арены в бойца для симулятора.
 */
import { ENDGAME_QUALITY, MAX_LEVEL } from '../../character/data/game.js';
import { SET_SLOTS } from '../../character/data/slots.js';
import { calcHero } from '../../character/rules/calc.js';
import { hero } from '../../character/state.js';
import { DEFAULT_COMPANIONS } from '../data/companions.js';
import { makeFighter } from '../engine/fighter.js';
import { duel } from '../state.js';

/* Один и тот же вид вещи во всех сетовых слотах */
export const sameKind = v => Object.fromEntries(SET_SLOTS.map(s => [s, v]));

/* [уровень, качество] бойца: общие или свои */
export const levelQuality = f => (duel.same || f.lv == null ? [duel.lv, duel.q] : [f.lv, f.q]);

export const isFighterEndgame = f => {
  const [l, q] = levelQuality(f);
  return l >= MAX_LEVEL && q >= ENDGAME_QUALITY;
};

/* Особые свойства бойца: слот -> id. f.sx = 1 - как у героя этого класса, иначе их нет */
export const chosenSpecials = f => (f.sx ? hero.by[f.c].sx : undefined);

/* Доп. характеристики вещей: слот -> коды. f.pr = 1 - как у героя этого класса, иначе стандартные */
export const chosenProps = f => (f.pr ? hero.by[f.c].p : undefined);

/* Герой с вкладки «Персонаж» превращается в бойца. Прочность не учитывается: на арене все целое */
export const buildFighter = (f, l = levelQuality(f)[0], q = levelQuality(f)[1]) => {
  const C = hero,
    by = { k: sameKind(f.kd), wp: f.wp, co: DEFAULT_COMPANIONS[f.c], sx: chosenSpecials(f), p: chosenProps(f) },
    d = C.dead;
  C.dead = 0;
  const R = calcHero(f.c, f.race, l, () => q, by);
  C.dead = d;
  return makeFighter(R, by);
};
