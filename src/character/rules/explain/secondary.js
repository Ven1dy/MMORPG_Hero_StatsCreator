/**
 * Объяснение доп. характеристики: база, вещи, сеты, раса. Подходит любому ключу SECONDARY.
 */
import { CLASSES } from '../../data/classes.js';
import { BASE_EVASION } from '../../data/game.js';
import { QUALITY } from '../../data/quality.js';
import { BASE_STATS, isFlat, isPlanned } from '../../data/secondary.js';
import { secondaryValue } from '../quality.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { EFFECTS_OF } from './effects.js';
import { amount, ledger } from './format.js';
import { labelOf } from './labels.js';
import { CHANCES, limitOf, overLimit } from './limits.js';
import { limitNote, secondaryScale } from './secondary-scale.js';
import { brokenNote, extrasOf, fromItems, groupItems, itemsWith } from './sources.js';
import { whereSecondary } from './where.js';

/* Уклонение и парирование зависят от класса, остальная база одинакова у всех */
const baseRow = id =>
  id === 'eva' || id === 'par'
    ? { label: 'База класса', note: CLASSES[hero.cls].n.toLowerCase(), add: id === 'eva' ? BASE_EVASION[hero.cls] : hero.cls === 'w' ? BASE_EVASION.par : 0 }
    : { label: 'База у всех', note: '', add: BASE_STATS[id] || 0 };

/* Первая доп. строка появляется на Uncommon */
const FIRST = 2;

function lineNote(id) {
  const at = q => `${amount(id, secondaryValue(id, hero.lv, q))} (${QUALITY[q][0]})`;
  return `Одна строка на вещи${isFlat(id) ? ` ${hero.lv} уровня` : ''} дает от ${at(FIRST)} до ${at(QUALITY.length - 1)}.`;
}

/* Честная пометка: число на вещи есть, а бой его еще не читает */
const PLANNED_NOTE = 'Пока только число: бой и оценка силы его не считают.';

/* Предел пишет шкала. Без шкалы он идет примечанием, а у характеристик без предела об этом сказано прямо */
const growthNote = (id, v, scale) =>
  scale
    ? ''
    : limitNote(id, v) || (CHANCES.includes(id) ? '' : `Предела нет, ${isFlat(id) ? 'каждая единица' : 'каждый процент'} дает одинаково.`);

export function explainSecondary(id) {
  const v = totals.v[id],
    text = amount(id, v),
    cap = limitOf(id),
    [per, now, note] = EFFECTS_OF[id] || [],
    perText = (cap === null || v < cap) && per?.(v),
    /* Пока характеристики нет, пример показывает одна лучшая строка на вещи */
    shown = v || secondaryValue(id, hero.lv, QUALITY.length - 1),
    nowText = now?.(shown),
    scale = secondaryScale(id, v, labelOf(id).name);
  return {
    value: v,
    text,
    gives: [
      ...(perText ? [[isFlat(id) ? '1 единица' : v ? 'Еще 1%' : 'Каждый 1%', perText]] : []),
      ...(nowText ? [[v ? `Сейчас ${text}` : `При ${amount(id, shown)}`, nowText]] : []),
    ],
    makeScale: scale,
    steps: ledger([baseRow(id), { label: 'С вещей', note: itemsWith(id), add: fromItems(id) }, ...extrasOf(id)], v, {
      digits: 1,
      unit: isFlat(id) ? '' : '%',
    }),
    notes: [isPlanned(id) ? PLANNED_NOTE : growthNote(id, v, scale), lineNote(id), note, ...brokenNote([id])].filter(Boolean),
    items: groupItems([[id, 1]], x => '+' + amount(id, x)),
    empty: () => whereSecondary(id),
    cap,
    over: overLimit(id, v),
  };
}
