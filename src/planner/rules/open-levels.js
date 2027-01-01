/**
 * С какого уровня источник дает качество и где его взять на уровне героя.
 */
import { BRANCH_MAX_RANK } from '../data/branches.js';
import { QUEST_LEVELS, SOURCES } from '../data/sources.js';
import { openedQualities } from './craft.js';
import { MOB_CHANCE, dropOdds } from './drop.js';
import { basePower, dungeonMaxQuality, qualityRange } from './power.js';

const LAST = 50;

/* Дает ли источник id качество q на уровне l. Для крафта считается, что профессия того же уровня и ветка прокачана */
export function isOpen(id, q, l) {
  const [low, high] = qualityRange(id);
  if (q < low || q > high) return false;
  if (id === 'dun') return q <= dungeonMaxQuality(l);
  if (id === 'craft') return openedQualities(l, BRANCH_MAX_RANK).includes(q);
  return (id !== 'hard' && id !== 'boss') || l >= LAST;
}

/* Уровни, на которых источник дает качество: [первый, последний]. null - не дает никогда */
export function openSpan(id, q) {
  const levels = Array.from({ length: LAST }, (_, i) => i + 1).filter(l => isOpen(id, q, l));
  return levels.length ? [levels[0], levels.at(-1)] : null;
}

/* Шанс качества в процентах. Крафт - null: редкость выбирает игрок */
const chanceOf = (id, q, l) => (id === 'craft' ? null : (dropOdds(id, l)[q] * (id === 'mob' ? MOB_CHANCE : 100)) / 100);

/* Где взять качество q: сначала то, что открыто на уровне l, потом ближайшее.
   { id, open, from, to, chance, power }: у закрытого источника шанс - на уровне открытия, силы нет */
export const waysTo = (q, l) =>
  SOURCES.flatMap(({ id }) => {
    const span = openSpan(id, q);
    if (!span) return [];
    const [from, to] = span,
      open = isOpen(id, q, l),
      level = id === 'quest' ? QUEST_LEVELS.findLast(x => x <= l) : l;
    return [{ id, open, from, to, chance: chanceOf(id, q, open ? l : from), power: open ? basePower(level, q, id) : null }];
  }).sort((a, b) => b.open - a.open || (a.open ? 0 : a.from - b.from));
