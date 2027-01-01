/**
 * Раздел «Три класса рядом»: характеристики в одинаковом шмоте.
 */
import { CLASSES } from '../../data/classes.js';
import { QUALITY } from '../../data/quality.js';
import { RACES } from '../../data/races.js';
import { STATS } from '../../data/stats.js';
import { calcHero } from '../../rules/calc.js';
import { hero } from '../../state.js';
import { icon } from '../../ui/icon.js';
import { $ } from '../../../core/dom.js';
import { formatFixed } from '../../../core/text.js';

export const COMPARE_BARS = [
  ['Здоровье', x => x.hp, '#e0404f'],
  ['Мана', x => x.mp, '#3f8fef'],
  ['Урон', x => x.atk, '#ffb14d'],
  ['Физическая защита', x => x.pd, '#b9c7cf'],
  ['Магическая защита', x => x.md, '#b48cff'],
];

export function classCards(A) {
  $('tgrid').innerHTML = A.map(x => {
    const X = CLASSES[x.c],
      l = hero.q < 3 ? 0 : hero.q < 6 ? 1 : 2;
    return `<article class="tc" style="--c:${X.c}" aria-current="${x.c === hero.cls}">
        <img src="img/hero/${X.looks[l]}.webp" alt="${X.n}" loading="lazy">
        <div>
          <h3>${X.n}</h3>
          <p class="tst">
            ${Object.keys(X.s)
              .map(k => `<span style="--c:${STATS[k].c}">${icon(STATS[k].i)}${x.t[k]}</span>`)
              .join('')}
          </p>
          ${COMPARE_BARS.map(
            ([n, f, c]) => `<div class="tb">
                <span>${n}</span><b>${formatFixed(f(x))}</b><i><u style="width:${(f(x) / Math.max(...A.map(f))) * 100}%;background-color:${c}"></u></i>
              </div>`,
          ).join('')}
        </div>
      </article>`;
  }).join('');
  $('tsub').textContent =
    `Все трое: ${hero.lv} уровень, ${RACES[hero.race][0].toLowerCase()}, весь шмот ${QUALITY[hero.q][0]}.`;
}

export function renderClassCompare() {
  classCards(Object.keys(CLASSES).map(k => calcHero(k, hero.race, hero.lv, () => hero.q)));
}
