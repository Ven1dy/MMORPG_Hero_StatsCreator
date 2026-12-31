/**
 * Раздел спутников: четыре семейства по пять видов.
 */
import { CLASSES } from '../../data/classes.js';
import { COMPANIONS } from '../../data/companions.js';
import { SECONDARY } from '../../data/secondary.js';
import { hero } from '../../state.js';
import { companionImage, wingsImage } from '../../ui/item-image.js';
import { $ } from '../../../core/dom.js';
import { lookButton } from '../../../item3d/button.js';
import { companionModel } from '../../../item3d/match.js';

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
                ) => `<div class="look3d-pair"><button class="cc ${k}" style="--c:${x[4] || X.c}" data-c="co:${k}:${i}" aria-pressed="${b.co[k] === i}"><span class="ci"><img src="${k === 'wings' ? wingsImage(i) : companionImage(k, i)}" alt="" loading="lazy"></span><b>${x[0]}</b><small data-tip="stat:${x[2]}">${SECONDARY[x[2]][0]} x2</small>
                    <p>${x[3]}</p>
                  </button>${lookButton(companionModel(k, i))}</div>`,
              )
              .join('')}
          </div>
        </div>`,
    )
    .join('');
}
