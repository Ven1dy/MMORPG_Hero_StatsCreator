/**
 * Мастерская, вкладка «Классы и расы».
 */
import { FIELDS, SHARE, addField } from '../fields.js';
import { CLASSES, CLASS_IDS } from '../../character/data/classes.js';
import { BASE_EVASION } from '../../character/data/game.js';
import { RACES } from '../../character/data/races.js';
import { STATS } from '../../character/data/stats.js';
import { formatNumber } from '../../core/text.js';

export function addClassFields() {
  for (const c of CLASS_IDS) {
    const X = CLASSES[c],
      n = X.n;
    for (const [k, t] of [
      ['dmg', 'Урон'],
      ['hp', 'Здоровье'],
      ['def', 'Защита'],
    ])
      addField(`${c}.${k}`, 'cls', n, t + ' целиком', X.k, k, { u: '%', mn: 10, cls: c });
    for (const k in X.s)
      addField(`${c}.${k}`, 'cls', n, `Доля очков: ${STATS[k].n.toLowerCase()}`, X.s, k, { cls: c, mn: 1 });
    addField(`${c}.pd`, 'cls', n, 'Физ. защита брони', X, 'pd', { ...SHARE, st: 5, cls: c });
    addField(`${c}.md`, 'cls', n, 'Маг. защита брони', X, 'md', { ...SHARE, st: 5, cls: c });
    addField(`${c}.eva`, 'cls', n, 'Уклонение, база', BASE_EVASION, c, { u: '%', cls: c });
    if (c === 'w') addField('w.par', 'cls', n, 'Парирование, база', BASE_EVASION, 'par', { u: '%', cls: c });
    addRaceFields(c);
  }
}

/* Бонус каждой расы этому классу. Вместе с числом меняется и подпись бонуса */
export function addRaceFields(c) {
  const n = CLASSES[c].n;
  RACES.forEach((q, i) => {
    const b = q[2][c],
      id = Object.keys(b[1])[0],
      nm = b[0].replace(/ \+.*/, '');
    FIELDS.push({
      id: `race.${i}.${c}`,
      g: 'cls',
      s: 'Бонусы рас',
      n: `${q[0]}, ${n.toLowerCase()}: ${nm.toLowerCase()}`,
      u: '%',
      st: 1,
      mn: 0,
      mx: 200,
      get: () => b[1][id],
      set: v => {
        b[1][id] = v;
        b[0] = `${nm} +${formatNumber(v)}%`;
      },
    });
  });
}
