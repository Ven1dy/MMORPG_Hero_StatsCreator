/**
 * Вкладка «Что выгоднее усилить»: прирост урона и выживания от каждой характеристики.
 */
import { MAIN_POINTS, leftOut, lineQuality, mainRows, pointSize, worthRows } from './rows.js';
import { statWorth } from './actions.js';
import { QUALITY } from '../../data/quality.js';
import { TARGETS } from '../../rules/worth-fight.js';
import { hero } from '../../state.js';
import { icon } from '../../ui/icon.js';
import { $ } from '../../../core/dom.js';
import { formatFixed, formatNumber } from '../../../core/text.js';

const SORTS = [
  ['all', 'Вместе'],
  ['dps', 'Урон'],
  ['ehp', 'Выживание'],
];

/* Прирост с нужной точностью; пусто, если его нет. Мелкий минус бывает от отражения: меньше получил, меньше вернул */
const gain = v => (v < 0.005 ? '' : `+${formatFixed(v, v < 1 ? 2 : 1)}%`);

const choice = (name, now, list) =>
  list
    .map(([k, n]) => `<button data-c="${name}:${k}" aria-pressed="${k === now}">${n}</button>`)
    .join('');

function meter(r, key, title, top) {
  const big = gain(r.line[key]),
    small = gain(r.point[key]);
  return `<div class="sw-m ${key}">
      <span>${title}</span><b>${big || 'нет'}</b>
      <i><u style="width:${Math.max(0, Math.min(100, (r.line[key] / top) * 100))}%"></u></i>
      <small>${small ? `за ${pointSize(r.id)}${r.unit}: ${small}` : ''}</small>
    </div>`;
}

const row = (r, top) => `<li class="sw-r" data-tip="stat:${r.id}" tabindex="0">
    ${icon(r.icon)}
    <div class="sw-n"><b>${r.name}</b><small>строка +${formatNumber(r.size)}${r.unit}${r.limit ? ' <em>предел достигнут</em>' : ''}</small></div>
    ${meter(r, 'dps', 'Урон', top)}${meter(r, 'ehp', 'Выживание', top)}
  </li>`;

const mainCard = r => `<div class="sw-c" style="--c:${r.color}" data-tip="stat:${r.id}" tabindex="0">
    ${icon(r.icon)}<b>${r.name}</b>
    <p>${
      r.gain
        ? [
            ['урон', gain(r.gain.dps)],
            ['выживание', gain(r.gain.ehp)],
          ]
            .filter(x => x[1])
            .map(x => `${x[0]} ${x[1]}`)
            .join(', ')
        : r.note
    }</p>
  </div>`;

/* Самые выгодные строки одной фразой */
function verdict(rows) {
  const best = key => rows.reduce((a, b) => (b.line[key] > a.line[key] ? b : a)),
    d = best('dps'),
    e = best('ehp'),
    text = (r, key) => `<b>${r.name}</b> (+${formatNumber(r.size)}${r.unit} дает ${gain(r.line[key])})`;
  return `Сейчас выгоднее всего для урона ${text(d, 'dps')}, для выживания ${text(e, 'ehp')}.`;
}

export function renderStatWorth() {
  const { target, by } = statWorth,
    rows = worthRows(target, by),
    top = Math.max(...rows.flatMap(r => [r.line.dps, r.line.ehp])),
    q = lineQuality();
  $('swtop').innerHTML = verdict(rows);
  $('swset').innerHTML = `<div class="kch"><span>Против кого</span><div role="group" aria-label="Против кого">
        ${choice(
          'worthFor',
          target,
          Object.entries(TARGETS).map(([k, x]) => [k, x.n]),
        )}</div></div>
    <div class="kch"><span>Что поставить первым</span><div role="group" aria-label="Порядок строк">${choice('worthBy', by, SORTS)}</div></div>`;
  $('swabout').textContent =
    `Цель: ${TARGETS[target].d}. Строка - одна доп. характеристика на вещи ${QUALITY[q][0]}, ${hero.lv} уровень.${hero.q < q ? ' На вещах хуже таких строк нет.' : ''}`;
  $('swmain').innerHTML =
    `<h3>${MAIN_POINTS} очков основной характеристики</h3><div class="sw-five">${mainRows(target).map(mainCard).join('')}</div>`;
  $('swlist').innerHTML = rows.map(r => row(r, top)).join('');
  $('swout').innerHTML = leftOut(target)
    .map(([id, n]) => `<span data-tip="stat:${id}" tabindex="0">${n}</span>`)
    .join('');
}
