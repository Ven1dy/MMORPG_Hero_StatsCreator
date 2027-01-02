/**
 * Мастерская, вкладка «Доп. характеристики».
 */
import { FIELDS, round6 } from '../fields.js';
import { SECONDARY, isFlat } from '../../character/data/secondary.js';
import { SECONDARY_GROUPS } from '../../character/data/stat-groups.js';

/* Вкладка «Доп. характеристики»: на экране прибавка за один ранг, в данных потолок за девять */
export function addSecondaryFields() {
  for (const { s, ids } of SECONDARY_GROUPS.flatMap(g => g.parts.map(x => ({ s: `${g.name}: ${x.name.toLowerCase()}`, ids: x.ids }))))
    for (const id of ids)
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
