/**
 * Что падает с мирового босса: имморталки трех классов, набор из трех частей и уникальное оружие.
 */
import { BOSSES } from '../data/bosses.js';
import { state } from '../state.js';
import { BOSS_ITEMS, BOSS_TRIO } from '../../character/data/boss-items.js';
import { CLASS_IDS } from '../../character/data/classes.js';
import { KIND_SOURCES } from '../../character/data/item-sources.js';
import { WEAPONS } from '../../character/data/weapons.js';

/* Босс, выбранный на экране «Прогрессия» или в добыче */
export const chosenBoss = () => BOSSES[state.foe] ?? BOSSES[0];

/* name - имя босса. Список по классам: { cls, items: [{ slot, name, trio }], set - имя набора или null }.
   Классы, для которых у босса вещей нет, пропущены */
export const bossLoot = name =>
  CLASS_IDS.map(cls => {
    const items = Object.entries(BOSS_ITEMS[cls])
      .filter(([, item]) => item[1] === name)
      .map(([slot, item]) => ({ slot, name: item[0], trio: !!item[3] }));
    return { cls, items, set: items.some(x => x.trio) ? BOSS_TRIO[cls][0] : null };
  }).filter(x => x.items.length);

/* Уникальное оружие, одинаковое у всех боссов: [{ cls, names }]. Пусто, если его источник в item-sources.js уже не боссы */
export const bossWeapons = () =>
  KIND_SOURCES.weapon.includes('boss') ? CLASS_IDS.map(cls => ({ cls, names: WEAPONS[cls].map(x => x[0]) })) : [];
