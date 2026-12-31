/**
 * Проверка сборки из памяти браузера или из чужого текста: остаются только известные игре значения.
 */
import { ARMOR_TYPES, nativeArmor } from '../../data/armor-types.js';
import { CLASSES } from '../../data/classes.js';
import { COMPANIONS } from '../../data/companions.js';
import { GAME, MAX_LEVEL } from '../../data/game.js';
import { QUALITY } from '../../data/quality.js';
import { RACES } from '../../data/races.js';
import { SECONDARY } from '../../data/secondary.js';
import { SETS } from '../../data/sets.js';
import { CLASS_POOLS } from '../../data/slot-pools.js';
import { SET_SLOTS, SLOT_BY_ID } from '../../data/slots.js';
import { WEAPONS } from '../../data/weapons.js';
import { countSame } from '../../rules/props.js';
import { specialsFor, whyNotSpecial } from '../../rules/specials.js';
import { slotsFor } from '../../state.js';

export const NAME_LENGTH = 40;

/* Имя: одна строка разумной длины. Половина знака, разрезанного пределом длины, убирается */
export const cleanName = v =>
  (typeof v === 'string' ? v : '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, NAME_LENGTH)
    .replace(/[\ud800-\udbff]$/, '')
    .trim();

const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v);

/* Целое от a до b, иначе d */
const whole = (v, a, b, d) => (Number.isInteger(v) && v >= a && v <= b ? v : d);

/* Свои характеристики вещей. Незнакомый код становится null.
   Подходит ли характеристика слоту, решает propsOf при расчете: в мастерской набор слота можно поменять */
function cleanProps(raw, slots) {
  const p = {};
  for (const s of slots) {
    const own = isObject(raw) && Object.hasOwn(raw, s) ? raw[s] : null;
    if (!Array.isArray(own)) continue;
    const row = own.slice(0, 4).map(id => (typeof id === 'string' && Object.hasOwn(SECONDARY, id) ? id : null));
    if (row.some(Boolean)) p[s] = row;
  }
  return p;
}

/* Особые свойства: только подходящие слоту. Повтор на второй серьге или втором кольце убирается */
function cleanSpecials(raw, slots) {
  const sx = {};
  for (const s of slots) {
    const id = isObject(raw) && Object.hasOwn(raw, s) ? raw[s] : null;
    if (specialsFor(s).some(x => x.id === id) && !whyNotSpecial(s, id, { sx })) sx[s] = id;
  }
  return sx;
}

/* Одна характеристика не больше чем на GAME.SAME вещах: лишние заменяются стандартными.
   То, что и так стоит на вещи по умолчанию, остается */
export function limitSame(b) {
  const slots = slotsFor(b.cls),
    { p } = b.by;
  for (const s in p)
    p[s] = p[s].map(id =>
      id && !CLASS_POOLS[b.cls][s].includes(id) && countSame(b.cls, id, b.by, slots) > GAME.SAME ? null : id,
    );
  return b;
}

/* Чистая сборка { cls, race, lv, q, qs, by } или null, если это не сборка. Порядок полей всегда один */
export function cleanBuild(raw) {
  if (!isObject(raw) || !isObject(raw.by) || typeof raw.cls !== 'string' || !Object.hasOwn(CLASSES, raw.cls))
    return null;
  const c = raw.cls,
    slots = slotsFor(c),
    top = QUALITY.length - 1,
    q = whole(raw.q, 0, top, 0),
    qs = {},
    k = {},
    co = {},
    ar = {},
    kinds = ['n', 'b', ...SETS[c].map((_, i) => String(i))],
    part = name => (isObject(raw.by[name]) ? raw.by[name] : {});
  for (const s of slots) {
    const v = isObject(raw.qs) ? whole(raw.qs[s], 0, top, q) : q;
    if (v !== q) qs[s] = v;
    const type = part('ar')[s];
    if (
      SLOT_BY_ID[s][3] === 'a' &&
      typeof type === 'string' &&
      Object.hasOwn(ARMOR_TYPES, type) &&
      type !== nativeArmor(c)
    )
      ar[s] = type;
  }
  for (const s of SET_SLOTS) k[s] = kinds.includes(part('k')[s]) ? part('k')[s] : 'n';
  for (const s in COMPANIONS) co[s] = whole(part('co')[s], 0, COMPANIONS[s].length - 1, 0);
  return {
    cls: c,
    race: whole(raw.race, 0, RACES.length - 1, 0),
    lv: whole(raw.lv, 1, MAX_LEVEL, 1),
    q,
    qs,
    by: {
      k,
      wp: whole(raw.by.wp, -1, WEAPONS[c].length - 1, -1),
      co,
      p: cleanProps(raw.by.p, slots),
      ar,
      sx: cleanSpecials(raw.by.sx, slots),
    },
  };
}
