/**
 * Что падает с мирового босса: имморталки трех классов и набор из трех частей.
 */
import { BOSS_ITEMS, BOSS_TRIO } from '../../character/data/boss-items.js';
import { CLASS_IDS } from '../../character/data/classes.js';

/* name - имя босса. Список по классам: { cls, items: [{ slot, name, trio }], set - имя набора или null }.
   Классы, для которых у босса вещей нет, пропущены */
export const bossLoot = name =>
  CLASS_IDS.map(cls => {
    const items = Object.entries(BOSS_ITEMS[cls])
      .filter(([, item]) => item[1] === name)
      .map(([slot, item]) => ({ slot, name: item[0], trio: !!item[3] }));
    return { cls, items, set: items.some(x => x.trio) ? BOSS_TRIO[cls][0] : null };
  }).filter(x => x.items.length);
