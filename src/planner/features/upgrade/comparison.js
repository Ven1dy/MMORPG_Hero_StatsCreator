/**
 * Сравнение вещи с ней же в любом другом качестве.
 */
import { $ } from '../../../core/dom.js';
import { ITEMS } from '../../data/items.js';
import { MAIN_STAT, PROPS } from '../../data/props.js';
import { QUALITY } from '../../data/quality.js';
import { bigSlot } from './view.js';
import { itemPower } from '../../rules/power.js';

export const comparisonSide =
  x => `<div style="--c:${QUALITY[x.q].c}">${bigSlot(x)}<b>${x.n}</b><span class="small">${QUALITY[x.q].n}, ${x.l} уровень</span>
    </div>`;

/* Заголовок: вещь поднимают, смотрят ниже или оставляют как есть */
const comparisonTitle = (it, nx) =>
  nx.q > it.q ? 'Какой станет вещь' : nx.q < it.q ? 'Какой была бы вещь' : it.q > 9 ? 'Вершина достигнута' : 'Вещь сейчас';

/* Разница со знаком; меньше нуля - красным */
const signedDiff = (d, unit = '') => `<em class="${d < 0 ? 'worse' : ''}">${d < 0 ? '' : '+'}${d}${unit}</em>`;

/* it - вещь сейчас, nx - она же в выбранном качестве. По строке на свойство, пропавшие тоже видны */
export function renderComparison(it, nx) {
  const same = nx.q === it.q,
    T = ITEMS[it.t],
    now = it.p || [],
    next = nx.p || [],
    ids = [...new Set([...now, ...next].map(x => x[0]))],
    a = itemPower(it),
    b = itemPower(nx);
  const row = (n, o, v, d, k = '') => `<div class="${k}">
      <span>${n}</span><span>${o === null ? '' : o + (same ? '' : ' → ')}${same ? '' : `<b>${v}</b>`}</span>${same ? '<em></em>' : d}
    </div>`;
  $('upv').innerHTML = `<h3>${comparisonTitle(it, nx)}</h3>
    ${
      same
        ? `<div class="cmp" style="grid-template-columns:minmax(0,1fr)">${comparisonSide(it)}</div>`
        : `<div class="cmp">${comparisonSide(it)}<svg viewBox="0 0 44 40" aria-hidden="true">
              <path d="M2 13h20V3l20 17-20 17V27H2z" fill="url(#gold)" stroke="#1b0f04" stroke-width="1.500"/>
            </svg>${comparisonSide(nx)}</div>`
    }
    <div class="diff">${row(MAIN_STAT[T.k], a, b, signedDiff(b - a), 'st')}${ids
      .map(i => {
        const o = now.find(x => x[0] === i),
          v = next.find(x => x[0] === i)?.[1] ?? 0,
          n = PROPS[T.k][i];
        return row(
          n[0].toUpperCase() + n.slice(1),
          o ? `+${o[1]}%` : null,
          v ? `+${v}%` : 'нет',
          o ? signedDiff(v - o[1], '%') : '<em>новое</em>',
        );
      })
      .join('')}</div>`;
}
