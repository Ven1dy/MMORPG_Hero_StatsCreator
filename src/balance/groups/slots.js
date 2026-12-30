/**
 * Мастерская, вкладка «Что на вещах».
 */
import { FIELDS } from '../fields.js';
import { QUALITY } from '../../character/data/quality.js';
import { SECONDARY, SECONDARY_GROUPS } from '../../character/data/secondary.js';
import { SLOT_POOLS } from '../../character/data/slot-pools.js';
import { SLOTS } from '../../character/data/slots.js';

const JEWELRY_GROUP = SECONDARY_GROUPS.find(x => x[0] === 'Только на бижутерии');

export const JEWELRY_IDS = JEWELRY_GROUP[1].split(' ');

/* Без щита эти характеристики не работают */
export const SHIELD_IDS = ['blk', 'blp'];

export const GEAR_IDS = SECONDARY_GROUPS.filter(x => x !== JEWELRY_GROUP)
  .flatMap(x => x[1].split(' '))
  .filter(x => !['as', 'cs', 'pen', 'mpen', 'eva', 'par', 'el'].includes(x));

export const POOL_NAMES = {
  sp: 'Скорость атаки или заклинаний',
  pn: 'Пробивание',
  df: 'Парирование или уклонение',
  eva: 'Уклонение',
  back: 'Урон в спину, у мага стихиями',
};

/* Вкладка «Что на вещах»: четыре места на каждом слоте */
export function addSlotFields() {
  for (const x of SLOTS) {
    const j = x[3] === 'j',
      o = (
        j
          ? JEWELRY_IDS
          : [...'sp pn df eva'.split(' '), ...GEAR_IDS.filter(i => x[0] === 'off' || !SHIELD_IDS.includes(i))]
      )
        .map(i => [i, POOL_NAMES[i] || SECONDARY[i][0]])
        .sort((a, b) => a[1].localeCompare(b[1], 'ru'));
    for (let i = 0; i < 4; i++)
      FIELDS.push({
        id: `pool.${x[0]}.${i}`,
        g: 'slot',
        s: x[1] + (/[12]$/.test(x[0]) ? ' ' + x[0].slice(-1) : ''),
        n: `${i + 1}-я, с ${QUALITY[i + 2][0]}`,
        o,
        get: () => SLOT_POOLS[x[0]][i],
        set: v => {
          SLOT_POOLS[x[0]][i] = v;
        },
      });
  }
}
