/**
 * Выбор игрока в одном виде: вид вещей, тип брони, спутники и характеристики каждого слота без пропусков.
 * choiceOf(build) читает сборку, buildOf(build, choice) собирает ее обратно, changesOf сравнивает два выбора.
 */
import { COMPANIONS } from '../../data/companions.js';
import { SET_SLOTS } from '../../data/slots.js';
import { CLASS_POOLS } from '../../data/slot-pools.js';
import { armorOf, propsOf, setArmor } from '../props.js';
import { slotsFor } from '../../state.js';

/* Слоты с типом брони: доспех и пояс */
export const ARMOR_SLOTS = [...SET_SLOTS, 'belt'];

/* { wp, k: слот -> вид, ar: слот -> тип, co: слот -> вид, p: слот -> коды по местам } */
export const choiceOf = ({ cls, by }) => ({
  wp: by.wp,
  k: { ...by.k },
  ar: Object.fromEntries(ARMOR_SLOTS.map(s => [s, armorOf(cls, s, by)])),
  co: { ...by.co },
  p: Object.fromEntries(slotsFor(cls).map(s => [s, [...propsOf(cls, s, by)]])),
});

export const copyChoice = x => ({
  wp: x.wp,
  k: { ...x.k },
  ar: { ...x.ar },
  co: { ...x.co },
  p: { ...x.p },
});

const same = (a, b) => a.every((id, i) => id === b[i]);

/* Та же сборка с другим выбором. Уровень и качество остаются */
export function buildOf(build, x) {
  const b = structuredClone(build),
    { cls, by } = b;
  Object.assign(by, { wp: x.wp, k: { ...x.k }, co: { ...x.co } });
  for (const s of ARMOR_SLOTS) if (armorOf(cls, s, by) !== x.ar[s]) setArmor(cls, s, x.ar[s], by);
  for (const s in x.p) {
    if (same(x.p[s], propsOf(cls, s, by))) continue;
    if (same(x.p[s], CLASS_POOLS[cls][s])) delete by.p[s];
    else (by.p ??= {})[s] = [...x.p[s]];
  }
  return b;
}

/* Чем выбор b отличается от a: [{ type, slot, from, to, place }]. type: wp, k, co, ar, p */
export function changesOf(a, b) {
  const out = [];
  if (a.wp !== b.wp) out.push({ type: 'wp', slot: 'weapon', from: a.wp, to: b.wp });
  for (const type of ['k', 'co', 'ar'])
    for (const slot in b[type])
      if (a[type][slot] !== b[type][slot]) out.push({ type, slot, from: a[type][slot], to: b[type][slot] });
  for (const slot in b.p)
    b.p[slot].forEach((to, place) => {
      const from = a.p[slot][place];
      if (from !== to) out.push({ type: 'p', slot, place, from, to });
    });
  return out;
}

/* Усиленная характеристика спутника */
export const strongOf = (slot, x) => COMPANIONS[slot]?.[x.co[slot]][2];
