/**
 * Пределы характеристик в бою из data/caps.js и средний множитель крита.
 */
import { CAPS, capped } from '../../data/caps.js';
import { GAME } from '../../data/game.js';
import { totals } from '../../totals.js';

/* Шанс больше 100% ничего не добавляет, отдельно об этом на экране не пишем */
export const CHANCES = ['exe', 'dbl', 'ign'];

/* Предел в процентах или null, если его нет */
export const limitOf = id => CAPS[id] ?? null;

/* Часть характеристики, которая работает в бою */
export const limited = (id, v) => Math.min(CHANCES.includes(id) ? 100 : Infinity, capped(id, v));

/* Сколько пропадает сверх предела */
export const overLimit = (id, v) => Math.max(0, +(v - capped(id, v)).toFixed(6));

/* Какая доля урона достается игроку, проценты: общее правило GAME.PVP и урон героя по игрокам */
export const playerShare = () => GAME.PVP * (1 + (totals.v.pvp || 0) / 100);

/* Сколько урона гасит щит при блоке, проценты. v - сила блока */
export const blockCut = (v = totals.v.blp || 0) => Math.min(100, GAME.BLK + limited('blp', v));

/* Реже этого по герою не попадают, как бы ни было велико уклонение, проценты */
export const MIN_HIT = 20;

export const hitChance = (acc, eva) => Math.max(MIN_HIT, Math.min(100, acc - limited('eva', eva)));

/* Во сколько раз криты в среднем увеличивают урон. v - доп. характеристики героя */
export const critFactor = v =>
  1 + (limited('cr', v.cr) / 100) * ((v.cd / 100 + (v.cdf || 0) / (totals.atk || 1)) * (1 + limited('exe', v.exe || 0) / 100) - 1);
