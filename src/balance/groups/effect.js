/**
 * Помощники для чисел внутри эффектов и бонусов.
 */
import { FIELDS } from '../fields.js';
import { formatNumber } from '../../core/text.js';

export const effect = (k, n, x) => [k, n, x || {}];

export const PERCENT = { u: '%' };

export const addBonusFields = (o, id, g, s, c, i) => {
  for (const n in o) {
    const b = o[n],
      e = b[1] && Object.keys(b[1])[0];
    if (e) {
      const nm = b[0].replace(/ \+.*/, '');
      FIELDS.push({
        id: `${id}.${n}`,
        g,
        s,
        cls: c,
        n: `${n} предмета: ${nm.toLowerCase()}`.replace(/^(5|6) предмета/, '$1 предметов'),
        u: '%',
        st: 1,
        mn: 0,
        mx: 300,
        get: () => b[1][e],
        set: v => {
          b[1][e] = v;
          b[0] = `${nm} +${formatNumber(v)}%`;
        },
      });
    }
  }
};
