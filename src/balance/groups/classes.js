/**
 * Мастерская, вкладка «Классы и расы».
 */
import { FIELDS, SHARE, addField } from '../fields.js';
import { ARMOR_TYPES } from '../../character/data/armor-types.js';
import { CLASSES, CLASS_IDS } from '../../character/data/classes.js';
import { BASE_EVASION } from '../../character/data/game.js';
import { RACES } from '../../character/data/races.js';
import { SECONDARY } from '../../character/data/secondary.js';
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
  }
  CLASS_IDS.forEach(addRaceFields);
  addArmorFields();
}

/* Прибавка с одной вещи каждого типа брони */
export function addArmorFields() {
  for (const t in ARMOR_TYPES) {
    const { n, bonus } = ARMOR_TYPES[t];
    addField(`armor.${t}`, 'cls', 'Типы брони', `${n}, с одной вещи: ${SECONDARY[bonus[0]][0].toLowerCase()}`, bonus, 1, {
      u: '%',
      st: 0.1,
      mx: 100,
    });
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
