/**
 * Раздел «Оружие 50 уровня»: пять карточек оружия класса.
 */
import { WEAPONS, WEAPON_SPEED } from '../../data/weapons.js';
import { thumbnails } from '../hero-screen/stage.js';
import { hero } from '../../state.js';
import { slotImage } from '../../ui/item-image.js';
import { $ } from '../../../core/dom.js';
import { capitalize, formatNumber } from '../../../core/text.js';

export function renderWeapons() {
  const c = hero.cls,
    b = hero.by[c];
  $('wgrid').innerHTML = WEAPONS[c]
    .map(
      (
        x,
        i,
      ) => `<button class="wc" style="--c:${x[1]}" data-c="wp:${i}" aria-pressed="${b.wp === i}"><span class="wi">${thumbnails['weapon' + c] ? `<img src="${thumbnails['weapon' + c][i]}" alt="">` : `<img class="ph" src="${slotImage('weapon')}" alt="">`}</span>
          <h3>${x[0]}</h3>
          <b>${x[2]}</b>
          <p>${x[3]}</p>
          <em>${WEAPON_SPEED[c][i] < 0.8 ? (c === 'm' ? 'Читается медленно' : 'Бьет редко, но больно') : WEAPON_SPEED[c][i] > 1.1 ? 'Бьет часто' : 'Средняя скорость'}: ${formatNumber(WEAPON_SPEED[c][i])} в секунду. ${capitalize(x[4])}</em></button>`,
    )
    .join('');
}
