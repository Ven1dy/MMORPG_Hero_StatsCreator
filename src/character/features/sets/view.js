/**
 * Раздел «Сеты»: облик, бонусы и кнопка «Надеть весь сет».
 */
import { SETS } from '../../data/sets.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { bonusList } from '../../ui/bonus-list.js';
import { $ } from '../../../core/dom.js';

export function renderSets() {
  const c = hero.cls;
  $('sgrid').innerHTML = SETS[c]
    .map(
      (x, i) => `<article class="sc" style="--c:${x[3]}">
          <img class="hero" src="img/character/${x[2]}.webp" alt="${x[0]}, облик" loading="lazy">
          <div>
            <h3>${x[0]}</h3>
            <p>${x[4]}</p>
            <ul class="bn">${bonusList(x[5], totals.cnt[i] || 0)}</ul>
            <button class="btn${totals.cnt[i] >= 6 ? ' main' : ''}" data-c="set:${i}">${totals.cnt[i] ? `Надето ${totals.cnt[i]} из 7` : 'Надеть весь сет'}</button>
          </div>
        </article>`,
    )
    .join('');
}
