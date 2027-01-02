/**
 * Раздел «Вся одежда в таблице»: вещи строками, характеристики столбцами, внизу итог и предел.
 */
import { tableColumns, tableGroups } from './columns.js';
import { ARMOR_TYPES } from '../../data/armor-types.js';
import { CAPS } from '../../data/caps.js';
import { QUALITY } from '../../data/quality.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { slotCell } from '../../ui/slot-cell.js';
import { $ } from '../../../core/dom.js';
import { byPlace } from '../../../core/slot-places.js';
import { lookButton } from '../../../item3d/button.js';
import { heroModel } from '../../../item3d/match.js';
import { formatNumber } from '../../../core/text.js';

/* Открытая группа столбцов. Живет до перезагрузки страницы */
let group = 'main';

export const gearTableActions = {
  /* какие характеристики показать */ gtblgroup(x) {
    group = x;
  },
};

const cell = v => (v ? formatNumber(v) : '');

const headCell = x =>
  `<th scope="col" data-tip="stat:${x.id}" tabindex="0">${x.name}${x.unit ? `, ${x.unit}` : ''}</th>`;

function itemRow(it, cols) {
  const on = hero.sel === it.s,
    about = [it.ar && ARMOR_TYPES[it.ar].n, !it.dur && 'сломана, ничего не дает'].filter(Boolean).join(', ');
  return `<tr class="gtbl-item${on ? ' gtbl-on' : ''}" style="--c:${QUALITY[it.q][1]}">
      <th scope="row"><div class="gtbl-name"><button class="gtbl-pick" data-c="sel:${it.s}" aria-pressed="${on}">${slotCell(it.s, { tag: 'span' })}<span><b>${it.n}</b><small>${it.sn}, <i>${QUALITY[it.q][0]}</i>${about ? `. ${about}` : ''}</small></span></button>${lookButton(heroModel(it, hero.by[it.c]), 'look3d-mini', '3D')}</div></th>
      ${cols
        .map(x => {
          const v = x.slots[it.s];
          return `<td${v && v === x.max ? ' class="gtbl-max"' : ''}>${cell(v)}</td>`;
        })
        .join('')}
    </tr>`;
}

/* Строка под вещами. Без единого числа не показывается */
const sumRow = (name, key, cols) =>
  cols.some(x => x[key])
    ? `<tr><th scope="row">${name}</th>${cols.map(x => `<td>${cell(x[key])}</td>`).join('')}</tr>`
    : '';

const totalRow = cols =>
  `<tr class="gtbl-total"><th scope="row">Итого</th>${cols.map(x => `<td>${formatNumber(x.total)}${x.unit}</td>`).join('')}</tr>`;

function capCell(x) {
  if (!(x.id in CAPS)) return '<td></td>';
  const over = x.total - CAPS[x.id];
  return `<td>${formatNumber(x.total)} из ${CAPS[x.id]}%${over > 0 ? `<em>пропадает ${formatNumber(over)}%</em>` : ''}</td>`;
}

const capRow = cols =>
  cols.some(x => x.id in CAPS)
    ? `<tr class="gtbl-cap"><th scope="row">Предел в бою</th>${cols.map(capCell).join('')}</tr>`
    : '';

const noteText = () =>
  ['main', 'all'].includes(group)
    ? 'В уроне, защите, здоровье и мане вещи уже посчитаны ее сила, ловкость или интеллект, живучесть и дух.'
    : 'Пустая ячейка: вещь эту характеристику не дает.';

export function renderGearTable() {
  const cols = tableColumns(group);
  $('gtblgroups').innerHTML = tableGroups().map(
    ([id, n]) => `<button data-c="gtblgroup:${id}" aria-pressed="${id === group}">${n}</button>`,
  ).join('');
  $('gtblnote').textContent = cols.length ? noteText() : 'Таких характеристик на вещах сейчас нет.';
  $('gtblbox').hidden = !cols.length;
  $('gtbl').innerHTML = `<thead>
      <tr><th scope="col">Вещь</th>${cols.map(headCell).join('')}</tr>
    </thead>
    <tbody>
      ${byPlace(totals.items, it => it.s).map(it => itemRow(it, cols)).join('')}
    </tbody>
    <tfoot>
      ${sumRow('Уровень и база', 'base', cols)}
      ${sumRow('Раса', 'race', cols)}
      ${sumRow('Сеты', 'sets', cols)}
      ${sumRow('Проценты к сумме', 'percent', cols)}
      ${totalRow(cols)}
      ${capRow(cols)}
    </tfoot>`;
}

/* Нажатие в любом месте строки равно нажатию на имя вещи */
export function bindGearTable() {
  $('gtblbox').addEventListener('click', e => {
    if (e.target.closest('button')) return;
    e.target.closest('.gtbl-item')?.querySelector('.gtbl-pick').click();
  });
}
