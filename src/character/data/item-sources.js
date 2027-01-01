/**
 * Откуда берется каждый вид вещи: номера источников из src/planner/data/sources.js. Чего здесь нет, берется везде, где есть ее качество.
 */

/* boss - имморталки, имя босса лежит в boss-items.js. Источник сетов еще не утвержден,
   вопрос о нем записан в разделе «Что нужно решить» */
export const KIND_SOURCES = {
  set: ['hard'],
  weapon: ['boss'],
  boss: ['boss'],
  companion: ['dun', 'hard', 'boss'],
};
