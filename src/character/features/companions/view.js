/**
 * Раздел спутников: четыре семейства по пять видов.
 */
import { CLASSES } from '../../data/classes.js';
import { COMPANIONS } from '../../data/companions.js';
import { SECONDARY } from '../../data/secondary.js';
import { thumbnails } from '../hero-screen/stage.js';
import { hero } from '../../state.js';
import { icon } from '../../ui/icon.js';
import { $ } from '../../../core/dom.js';

export function renderCompanions() {
  const X = CLASSES[hero.cls],
    b = hero.by[hero.cls];
  $('cogrid').innerHTML = Object.keys(COMPANIONS)
    .map(
      k => `<div class="cog">
          <h3>${k === 'wings' ? 'Крылья' : k === 'pet' ? 'Питомцы' : k === 'mount' ? 'Скакуны' : 'Духи'}</h3>
          <div>
            ${COMPANIONS[k]
              .map(
                (
                  x,
                  i,
                ) => `<button class="cc ${k}" style="--c:${x[4] || X.c}" data-c="co:${k}:${i}" aria-pressed="${b.co[k] === i}"><span class="ci">${k === 'wings' ? (thumbnails.wings ? `<img src="${thumbnails.wings[i]}" alt="">` : icon(x[1])) : k === 'spirit' ? icon(x[1]) : `<img src="img/character/p-${x[1]}.webp" alt="">`}</span><b>${x[0]}</b><small data-tip="stat:${x[2]}">${SECONDARY[x[2]][0]} x2</small>
                    <p>${x[3]}</p>
                  </button>`,
              )
              .join('')}
          </div>
        </div>`,
    )
    .join('');
}
