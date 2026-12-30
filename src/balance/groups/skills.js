/**
 * Мастерская, вкладка «Умения».
 */
import { SHARE, addField } from '../fields.js';
import { CLASSES } from '../../character/data/classes.js';
import { SKILLS } from '../../duel/engine/skills.js';

export const addSkill = (c, k, l) =>
  l.forEach(([i, n, x]) =>
    addField(
      `sk.${c}.${k}.${i}`,
      'skill',
      CLASSES[c].n + ': ' + SKILLS[c][k][0].toLowerCase(),
      n,
      SKILLS[c][k],
      i,
      { cls: c, ...x },
    ),
  );

export const DAMAGE = { ...SHARE, st: 5 };

export const COOLDOWN = { u: 'с', mn: 0.5 };

export const METERS = { u: 'м' };

export const MANA = { ...SHARE, st: 5 };

export const SECONDS = { u: 'с', st: 0.1 };

/* Вкладка «Умения». Число в скобках - место в строке умения из src/duel/engine/skills.js */
export function addSkillFields() {
  addSkill('w', 'hit', [
    [2, 'Урон', DAMAGE],
    [1, 'Дальность', METERS],
  ]);
  addSkill('w', 'dash', [
    [3, 'Урон', DAMAGE],
    [1, 'Перезарядка', COOLDOWN],
    [2, 'Дальность', METERS],
    [5, 'Оглушение', SECONDS],
    [4, 'Цена маны', MANA],
  ]);
  addSkill('w', 'heavy', [
    [2, 'Урон', DAMAGE],
    [1, 'Перезарядка', COOLDOWN],
    [3, 'Цена маны', MANA],
  ]);
  addSkill('w', 'guard', [
    [2, 'Режет урон на', { ...SHARE, mx: 100 }],
    [3, 'Длится', SECONDS],
    [1, 'Перезарядка', COOLDOWN],
  ]);
  addSkill('a', 'hit', [
    [2, 'Урон', DAMAGE],
    [1, 'Дальность', METERS],
  ]);
  addSkill('a', 'aim', [
    [2, 'Урон', DAMAGE],
    [4, 'Подготовка', SECONDS],
    [1, 'Перезарядка', COOLDOWN],
    [3, 'Цена маны', MANA],
  ]);
  addSkill('a', 'back', [
    [2, 'Отскок', METERS],
    [3, 'Замедляет врага на', { ...SHARE, st: 5, mx: 95 }],
    [4, 'Замедление длится', SECONDS],
    [1, 'Перезарядка', COOLDOWN],
    [5, 'Цена маны', MANA],
  ]);
  addSkill('m', 'hit', [
    [2, 'Урон', DAMAGE],
    [1, 'Дальность', METERS],
    [3, 'Цена маны', MANA],
  ]);
  addSkill('m', 'big', [
    [2, 'Урон', DAMAGE],
    [4, 'Подготовка', SECONDS],
    [1, 'Перезарядка', COOLDOWN],
    [3, 'Цена маны', MANA],
  ]);
  addSkill('m', 'nova', [
    [2, 'Урон', DAMAGE],
    [4, 'Заморозка', SECONDS],
    [1, 'Перезарядка', COOLDOWN],
    [3, 'Цена маны', MANA],
  ]);
  addSkill('m', 'blink', [
    [2, 'Дальность', METERS],
    [1, 'Перезарядка', COOLDOWN],
    [3, 'Цена маны', MANA],
  ]);
}
