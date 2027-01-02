/**
 * Настройки арены, которые хранятся в браузере.
 */
import { readJson, writeJson } from '../core/storage.js';

export const DEFAULTS = {
  f: [
    { c: 'w', race: 0, kd: '0', wp: 0 },
    { c: 'm', race: 0, kd: '0', wp: 2 },
  ],
  lv: 50,
  q: 7,
  sp: 1,
  same: 1,
  live: 1,
  room: 'hall',
  tab: 'base',
  cl: '',
  log: [],
};

export const STORAGE_KEY = 'mmo-duel-v1';

export const saved = readJson(STORAGE_KEY);

/* Настройки арены: f - два бойца, lv и q - общие уровень и качество, sp - скорость показа, same - одинаковый шмот,
   live - считать сразу, room - место боя из stage3d/arena/themes, tab и cl - вкладка и класс в мастерской, log - журнал тестов.
   У бойца sx: 1 - особые свойства как у моего героя, 0 или нет поля - без них,
   pr: 1 - доп. характеристики вещей как у моего героя, 0 или нет поля - стандартные */
export const duel = saved?.f?.length === 2 ? { ...DEFAULTS, ...saved } : DEFAULTS;

export const saveDuel = () => writeJson(STORAGE_KEY, duel);
