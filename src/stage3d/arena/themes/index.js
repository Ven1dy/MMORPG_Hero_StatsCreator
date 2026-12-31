/**
 * Список арен: описания без three.js. Нужен и сцене, и выбору арены на странице.
 */
import { FORGE } from './forge.js';
import { GLADE } from './glade.js';
import { HALL } from './hall.js';
import { ICE } from './ice.js';

export const THEMES = [HALL, ICE, FORGE, GLADE];

/* Описание по id. Незнакомый id из старой или чужой записи открывает зал */
export const themeOf = id => THEMES.find(x => x.id === id) ?? HALL;
