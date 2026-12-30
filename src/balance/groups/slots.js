/**
 * Мастерская, вкладка «Что на вещах».
 */
import { FIELDS } from '../fields.js';
import { SECONDARY_GROUPS } from './secondary.js';
import { QUALITY } from '../../character/data/quality.js';
import { SECONDARY } from '../../character/data/secondary.js';
import { SLOT_POOLS } from '../../character/data/slot-pools.js';
import { SLOTS } from '../../character/data/slots.js';

export const JEWELRY_IDS = SECONDARY_GROUPS[3][1].split(' ');

export const GEAR_IDS = SECONDARY_GROUPS.filter((_, i) => i !== 3)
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
          : [...'sp pn df eva'.split(' '), ...GEAR_IDS.filter(i => i !== 'blk' || x[0] === 'off')]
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
