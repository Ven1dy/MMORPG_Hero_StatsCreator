/**
 * Кнопки «какая вещь в слоте»: оружие, сет, босс, вид спутника.
 */
import { COMPANIONS } from '../../data/companions.js';
import { SETS } from '../../data/sets.js';
import { SET_SLOTS } from '../../data/slots.js';
import { WEAPONS } from '../../data/weapons.js';
import { hero } from '../../state.js';

export const chipButton = (v, on, t, col) =>
  `<button data-c="${v}" aria-pressed="${on}" ${col ? `style="--k:${col}"` : ''}>${t}</button>`;

/* Кнопки выбора: какое оружие, какой сет или какой вид спутника */
export function variantChips(it) {
  const s = it.s,
    b = hero.by[hero.cls];
  let ch = '';
  if (s === 'weapon')
    ch =
      WEAPONS[hero.cls].map((x, i) => chipButton('wp:' + i, b.wp === i, x[0], x[1])).join('') +
      chipButton('wp:-1', b.wp < 0, 'Обычное');
  else if (SET_SLOTS.includes(s))
    ch =
      SETS[hero.cls].map((x, i) => chipButton(`k:${s}:${i}`, b.k[s] === String(i), x[0], x[3])).join('') +
      chipButton(`k:${s}:b`, b.k[s] === 'b', 'С босса', '#ff5560') +
      chipButton(`k:${s}:n`, b.k[s] === 'n', 'Обычная');
  else if (COMPANIONS[s])
    ch = COMPANIONS[s].map((x, i) => chipButton(`co:${s}:${i}`, b.co[s] === i, x[0], x[4])).join('');
  return ch
    ? `<div class="kch">
        <span>${COMPANIONS[s] ? 'Вид' : s === 'weapon' ? 'Какое оружие' : 'Какая вещь'}</span>
        <div>${ch}</div>
      </div>`
    : '';
}
