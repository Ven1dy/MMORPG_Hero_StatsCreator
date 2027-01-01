/**
 * Вещь с мирового босса: его имморталка, уникальное оружие или обычная вещь.
 */
import { randomInt } from '../../core/math.js';
import { UNIQUE_CHANCE } from '../data/bosses.js';
import { ITEMS } from '../data/items.js';
import { bossLoot, bossWeapons } from './bosses.js';
import { dropOdds, rollIndex } from './drop.js';
import { makeItem } from './make-item.js';
import { armorCode, uniqueOf, weaponCode } from './unique.js';

/* Вид оружия и вес брони класса: воин с мечом и в тяжелой, лучник с луком и в средней, маг с посохом и в легкой */
const CLASS_WEAPON = { w: 'меч', a: 'лук', m: 'посох' };
const CLASS_WEIGHT = { w: 2, a: 1, m: 0 };

/* Именная вещь 50 уровня по ее коду */
export function makeUnique(u, q) {
  const { cls, slot, name } = uniqueOf({ u }),
    kind = ITEMS.findIndex(x => x.s === slot && (slot !== 'weapon' || x.n === CLASS_WEAPON[cls]));
  return { ...makeItem('boss', 50, q, kind, CLASS_WEIGHT[cls]), n: name, u };
}

/* Коды всего именного, что дает босс */
export const bossCodes = name => ({
  armor: bossLoot(name).flatMap(({ cls, items }) => items.map(x => armorCode(cls, x.slot))),
  weapon: bossWeapons().flatMap(({ cls, names }) => names.map((_, i) => weaponCode(cls, i))),
});

/* Одно убийство. Если именного такого вида у босса нет, падает обычная вещь */
export function rollBossItem(name) {
  const q = rollIndex(dropOdds('boss')),
    roll = Math.random() * 100,
    kind = roll < UNIQUE_CHANCE.armor ? 'armor' : roll < UNIQUE_CHANCE.armor + UNIQUE_CHANCE.weapon ? 'weapon' : null,
    codes = kind ? bossCodes(name)[kind] : [];
  return codes.length ? makeUnique(codes[randomInt(0, codes.length - 1)], q) : makeItem('boss', 50, q);
}
