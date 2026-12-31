/**
 * Что сравнивается: свойства каждого вида вещей с числами для качества героя и установка лучших.
 */
import { SPECIALS, SPECIAL_QUALITY } from '../../data/specials.js';
import { slotsFor } from '../../state.js';
import { setSpecial, specialValue } from '../specials.js';

const familyOf = s => s.replace(/\d$/, '');

/* Виды вещей, на которых свойство действует: [{ family, slots, q, list: [{ sp, v }] }].
   slots - места от лучшего качества к худшему, числа считаются для лучшего. Свойства не для дуэли пропущены */
export function optionsOf(build) {
  const quality = s => build.qs[s] ?? build.q,
    open = slotsFor(build.cls).filter(s => quality(s) >= SPECIAL_QUALITY);
  return Object.entries(SPECIALS).flatMap(([family, all]) => {
    const slots = open.filter(s => familyOf(s) === family).sort((a, b) => quality(b) - quality(a));
    if (!slots.length) return [];
    const q = quality(slots[0]);
    return [{ family, slots, q, list: all.filter(sp => !sp.off).map(sp => ({ sp, v: specialValue(sp, q) })) }];
  });
}

/* Числа лучших свойств всех вещей { id: число }. У второй серьги и второго кольца - по их качеству */
export const bestValues = (groups, build) =>
  Object.fromEntries(
    groups.flatMap(g =>
      g.rows
        .filter(x => x.pick)
        .map((x, i) => [x.id, specialValue(SPECIALS[g.family].find(sp => sp.id === x.id), build.qs[g.slots[i]] ?? build.q)]),
    ),
  );

/* Поставить лучшие свойства вида вещей в сборку by */
export function putBest(by, { family, slots, rows }) {
  const ids = rows.filter(x => x.pick).map(x => x.id);
  for (const s in by.sx) if (familyOf(s) === family && (slots.includes(s) || ids.includes(by.sx[s]))) delete by.sx[s];
  ids.forEach((id, i) => setSpecial(slots[i], id, by));
}

/* Лучшие свойства этого вида вещей уже стоят */
export const hasBest = (by, { slots, rows }) => {
  const now = slots.map(s => by.sx?.[s]);
  return rows.filter(x => x.pick).every(x => now.includes(x.id));
};
