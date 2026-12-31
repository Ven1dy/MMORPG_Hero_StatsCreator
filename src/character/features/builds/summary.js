/**
 * Сборка двумя строками: класс, раса, уровень, качество и главные числа. Для карточки и полосы ссылки.
 */
import { CLASSES } from '../../data/classes.js';
import { QUALITY } from '../../data/quality.js';
import { RACES } from '../../data/races.js';
import { formatFixed } from '../../../core/text.js';

export const whoLine = b =>
  `${CLASSES[b.cls].n}, ${RACES[b.race][0].toLowerCase()}, ${b.lv} уровень, ${QUALITY[b.q][0]}${Object.keys(b.qs).length ? ' и другие качества' : ''}`;

export const numbersLine = R =>
  `<p class="bldnum"><span>Урон <b>${formatFixed(R.atk)}</b></span> <span>Здоровье <b>${formatFixed(R.hp)}</b></span> <span>Сила героя <b>${formatFixed(R.pow)}</b></span></p>`;
