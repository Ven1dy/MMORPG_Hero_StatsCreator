/**
 * Типы брони: латы, кожа, ткань. Тип есть у каждой части доспеха.
 * own - класс, чей это родной тип: доли защиты берутся из его pd и md.
 * bonus - характеристика и прибавка с одной вещи.
 */
import { CLASSES } from './classes.js';

export const ARMOR_TYPES = {
  plate: {
    n: 'Латы',
    own: 'w',
    i: '@checked-shield',
    c: '#c9d3da',
    d: 'Держат удары оружием, магию почти не гасят.',
    bonus: ['hp', 0.5],
  },
  leather: {
    n: 'Кожа',
    own: 'a',
    i: '@dodging',
    c: '#d9a066',
    d: 'Одинаково защищает от оружия и магии.',
    bonus: ['eva', 0.5],
  },
  cloth: {
    n: 'Ткань',
    own: 'm',
    i: '@magic-shield',
    c: '#9db4ff',
    d: 'Гасит магию, от оружия почти не спасает.',
    bonus: ['cdr', 0.5],
  },
};

export const nativeArmor = c => Object.keys(ARMOR_TYPES).find(k => ARMOR_TYPES[k].own === c);

/* Доли физической и магической защиты */
export const armorShares = t => {
  const X = CLASSES[ARMOR_TYPES[t].own];
  return [X.pd, X.md];
};
