/**
 * Мастерская, вкладка «Доп. характеристики».
 */
import { FIELDS, round6 } from '../fields.js';
import { SECONDARY, isFlat } from '../../character/data/secondary.js';

export const SECONDARY_GROUPS = [
  ['Атака', 'dmf cr cd as cs acc pen mpen pve back el cdr'],
  ['Защита', 'hpf res tgh eva par blk'],
  ['Полезные', 'mpf ms mnt luck xp'],
  ['Только на бижутерии', 'gd dbl exe ls mst hpk mpk cost ign thr heal rgn stn'],
  ['Сопротивления', 'rfi ric rli rna rlt rdk'],
];

/* Вкладка «Доп. характеристики»: на экране прибавка за один ранг, в данных потолок за девять */
export function addSecondaryFields() {
  for (const [s, l] of SECONDARY_GROUPS)
    for (const id of l.split(' '))
      FIELDS.push({
        id: 'sec.' + id,
        g: 'sec',
        s,
        n: SECONDARY[id][0],
        u: isFlat(id) ? '' : '%',
        st: isFlat(id) ? 1 : 0.1,
        mn: 0,
        mx: 999,
        sec: 1,
        get: () => round6(SECONDARY[id][1] / 9),
        set: v => {
          SECONDARY[id][1] = round6(v * 9);
        },
      });
}
