/**
 * Сравнение двух сборок: что надето, главные числа и все отличия.
 */
import { ui } from './store.js';
import { BOSS_TRIO } from '../../data/boss-items.js';
import { CLASSES } from '../../data/classes.js';
import { QUALITY } from '../../data/quality.js';
import { SETS } from '../../data/sets.js';
import { MAIN_ROWS, calcBuild, currentBuild, diffHeroes } from '../../rules/compare.js';
import { $ } from '../../../core/dom.js';
import { formatFixed, formatNumber } from '../../../core/text.js';

/* Имя вводит игрок или присылает другой: в разметку оно попадает только через эту функцию */
export const escapeHtml = v => v.replace(/[&<>"']/g, x => `&#${x.charCodeAt(0)};`);

const NOW = 'Надето сейчас';

/* Собранные наборы, у которых работает хотя бы один бонус */
const setNames = (c, R) =>
  [...new Set(R.bon.map(x => x[0]))]
    .map(n => {
      const i = SETS[c].findIndex(x => x[0] === n);
      return `${n} (${i < 0 && n === BOSS_TRIO[c][0] ? R.tr : R.cnt[i]})`;
    })
    .join(', ') || 'нет';

/* Свойства, которые работают: у вещей ниже Mythic их нет. По алфавиту, чтобы порядок колец и серег не считался отличием */
const specialNames = R =>
  R.items
    .flatMap(x => (x.sx ? [x.sx.n] : []))
    .sort((a, b) => a.localeCompare(b, 'ru'))
    .join(', ') || 'нет';

const wornRows = (A, B) =>
  [
    ['Класс', x => CLASSES[x.b.cls].n],
    ['Уровень', x => x.b.lv],
    ['Качество', x => QUALITY[x.b.q][0] + (Object.keys(x.b.qs).length ? ' и другие' : '')],
    ['Оружие', x => x.R.items.find(i => i.s === 'weapon').n],
    ['Наборы', x => setNames(x.b.cls, x.R)],
    ['Особые свойства', x => specialNames(x.R)],
  ]
    .map(
      ([n, f]) =>
        `<tr><th scope="row">${n}</th><td>${f(A)}</td><td>${f(B)}</td><td>${f(A) === f(B) ? 'равно' : 'разные'}</td></tr>`,
    )
    .join('');

/* Лучшее число помечено стрелкой и жирным, в последнем столбце написано, где и на сколько больше */
function numberRow({ id, name, from, to, unit }) {
  const d = Math.round((to - from) * 10) / 10,
    cell = (v, best) =>
      `<td class="bldv${best ? ' bldbest' : ''}">${best ? '<i aria-hidden="true">▲</i> ' : ''}${formatNumber(v)}${unit}</td>`,
    tip = id ? ` data-tip="stat:${id}" tabindex="0"` : '';
  return `<tr>
      <th scope="row"${tip}>${name}</th>${cell(from, d < 0)}${cell(to, d > 0)}
      <td>${d ? `${d > 0 ? 'Б' : 'А'} на ${formatNumber(Math.abs(d))}${unit}` : 'равно'}</td>
    </tr>`;
}

export function compareTable(A, B) {
  const main = [
      ['', 'Сила героя', x => x.pow, ''],
      ...MAIN_ROWS,
      ['', 'Урон в секунду, примерно', x => Math.round(x.dps), ''],
      ['', 'Сколько урона выдержит, примерно', x => Math.round(x.ehp), ''],
    ].map(([id, name, f, unit]) => ({ id, name, from: f(A.R), to: f(B.R), unit })),
    mainIds = MAIN_ROWS.map(x => x[0]),
    rest = diffHeroes(A.R, B.R).filter(x => !mainIds.includes(x.id)),
    head = t => `<tr class="bldgr"><th colspan="4" scope="colgroup">${t}</th></tr>`;
  return `<table class="bldt">
      <thead><tr><th scope="col">Что сравниваем</th><th scope="col">А: ${escapeHtml(A.name)}</th><th scope="col">Б: ${escapeHtml(B.name)}</th><th scope="col">Где больше</th></tr></thead>
      <tbody>
        ${head('Что надето')}${wornRows(A, B)}
        ${head('Главные числа')}${main.map(numberRow).join('')}
        ${head(rest.length ? `Остальные отличия: ${formatFixed(rest.length)}` : 'В остальных характеристиках отличий нет')}${rest.map(numberRow).join('')}
      </tbody>
    </table>`;
}

export function renderBuildCompare(builds) {
  $('bldcmp').hidden = !builds.length;
  if (!builds.length) return;
  const has = id => id === 'now' || builds.some(x => x.id === id);
  if (!has(ui.a)) ui.a = 'now';
  if (!has(ui.b)) ui.b = builds.find(x => x.id !== ui.a)?.id ?? 'now';
  const pick = id => {
      const b = id === 'now' ? currentBuild() : builds.find(x => x.id === id);
      return { b, name: id === 'now' ? NOW : b.name, R: calcBuild(b) };
    },
    options = on =>
      [['now', NOW], ...builds.map(x => [x.id, x.name])]
        .map(([id, n]) => `<option value="${id}"${id === on ? ' selected' : ''}>${escapeHtml(n)}</option>`)
        .join('');
  $('blda').innerHTML = options(ui.a);
  $('bldb').innerHTML = options(ui.b);
  $('bldtab').innerHTML = compareTable(pick(ui.a), pick(ui.b));
}
