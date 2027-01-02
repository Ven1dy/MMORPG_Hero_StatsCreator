/**
 * Особые свойства бойца арены: какие действуют и менялся ли выбор на вкладке героя.
 */
import { SPECIAL_BY_ID } from '../../character/data/specials.js';
import { itemSpecial } from '../../character/rules/specials.js';
import { slotsFor } from '../../character/state.js';
import { duel } from '../state.js';
import { chosenProps, chosenSpecials, levelQuality } from './fighter.js';

/* Свойства бойца с текстом для его качества: [{ id, n, d, v, off }]. Ниже нужного качества пусто */
export const fighterSpecials = f => {
  const q = levelQuality(f)[1],
    by = { sx: chosenSpecials(f) };
  return slotsFor(f.c)
    .map(s => itemSpecial(s, q, by))
    .filter(Boolean)
    .map(x => ({ ...x, off: SPECIAL_BY_ID[x.id].off }));
};

/* Выбор обоих бойцов одной строкой: другая строка - бой нужно считать заново */
export const heroKey = () => JSON.stringify(duel.f.map(f => [chosenSpecials(f), chosenProps(f)]));
