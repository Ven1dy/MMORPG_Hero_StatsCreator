/**
 * Раздел «Три класса рядом» и грубая проверка баланса.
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
        <img src="img/character/${X.looks[l]}.webp" alt="${X.n}" loading="lazy">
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

/* Грубая проверка баланса: насколько самый сильный класс обгоняет самый слабый */
export function balanceBars(A) {
  const mx = Math.max(...A.map(x => x.all)),
    mn = Math.min(...A.map(x => x.all)),
    gap = Math.round((mx / mn - 1) * 100),
    F = [
      ['Урон в секунду', 'dps', '#ffb14d'],
      ['Сколько урона выдержит', 'ehp', '#e0404f'],
      ['Общая мощь', 'all', '#8be07a'],
    ];
  $('bal').innerHTML = `<div class="bt">
      ${F.map(
        ([n, f, c]) => `<div>
            <h3>${n}</h3>
            ${A.map(
              x => `<p>
                  <span>${CLASSES[x.c].n}</span><i><u style="width:${(x[f] / Math.max(...A.map(y => y[f]))) * 100}%;background-color:${c}"></u></i><b>${f === 'all' ? Math.round((x.all / mx) * 100) + '%' : formatFixed(Math.round(x[f]))}</b>
                </p>`,
            ).join('')}
          </div>`,
      ).join('')}
    </div>
    <p class="bv ${gap > 15 ? 'bad' : ''}">
      <b>Разрыв между самым сильным и самым слабым классом: ${gap}%.</b> ${gap > 15 ? 'Это много: игроки уйдут в один класс. Числа нужно править.' : 'Это нормально: никто не выбивается вперед.'} Расчет грубый: он знает урон, защиту и дистанцию, но не умения.</p>`;
}

export function renderClassCompare() {
  const A = Object.keys(CLASSES).map(k => calcHero(k, hero.race, hero.lv, () => hero.q));
  classCards(A);
  balanceBars(A);
}
