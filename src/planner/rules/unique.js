/**
 * Именная вещь в сумке: имморталка или уникальное оружие. В вещи лежит только код u, остальное берется из данных героя.
 */
import { BOSS_ITEMS } from '../../character/data/boss-items.js';
import { WEAPONS } from '../../character/data/weapons.js';

/* Код: класс:слот у имморталки, класс:weapon:номер у оружия. Он лежит в сохранениях, менять его нельзя */
export const armorCode = (cls, slot) => `${cls}:${slot}`;
export const weaponCode = (cls, i) => `${cls}:weapon:${i}`;

/* { cls, slot, i, name, effect, text, boss, trio } или null у обычной вещи. boss есть только у имморталки, i - у оружия */
export function uniqueOf(it) {
  if (!it.u) return null;
  const [cls, slot, n] = it.u.split(':');
  if (slot === 'weapon') {
    const x = WEAPONS[cls]?.[n];
    return x ? { cls, slot, i: +n, name: x[0], effect: x[2], text: x[3], trio: false } : null;
  }
  const x = BOSS_ITEMS[cls]?.[slot];
  return x ? { cls, slot, name: x[0], effect: '', text: x[2], boss: x[1], trio: !!x[3] } : null;
}
