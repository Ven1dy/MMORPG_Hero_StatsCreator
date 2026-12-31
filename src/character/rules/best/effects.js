/**
 * Особенности вещей словами: что из них оценка считает, а что нет. Нужно, чтобы не выдавать «не посчитано» за ноль.
 */
import { WEAPONS } from '../../data/weapons.js';
import { setBonuses } from '../calc.js';

/* Мог бы power их учесть: снаряды огненного шара считает volley в worth-fight.js */
export function isCounted(item, items) {
  if (item.c !== 'm' || !item.imm) return false;
  const fire = WEAPONS.m[2][0];
  if (item.s === 'weapon') return item.n === fire;
  const weapon = items.find(x => x.s === 'weapon');
  return item.s === 'head' && (weapon.n === fire || !weapon.imm);
}

/* Все особенности героя: [{ name, text, counted }]. Числовые бонусы сетов сюда не входят, они видны в характеристиках */
export function effectsOf(R) {
  return [
    ...R.items.filter(x => x.imm).map(x => ({ name: x.n, text: x.imm[1], counted: isCounted(x, R.items) })),
    ...R.items.filter(x => x.fx).map(x => ({ name: x.n, text: x.fx[1], counted: false })),
    ...setBonuses(R.c, R.cnt, R.tr)
      .filter(b => !b[3])
      .map(([name, n, text]) => ({ name: `${name}, ${n} предм.`, text, counted: false })),
  ];
}

/* Что появилось и что пропало: { plus, minus } */
export function effectsDiff(A, B) {
  const a = effectsOf(A),
    b = effectsOf(B),
    without = (list, other) => list.filter(x => !other.some(y => y.text === x.text && y.name === x.name && y.counted === x.counted));
  return { plus: without(b, a), minus: without(a, b) };
}
