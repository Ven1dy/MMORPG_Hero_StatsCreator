/**
 * Какой станет вещь после улучшения.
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

/* Какой станет вещь: было и стало, по строке на свойство */
export function renderComparison(it, nx, top) {
  const T = ITEMS[it.t],
    a = itemPower(it),
    b = itemPower(nx);
  const row = (n, o, v, d, k = '') => `<div class="${k}">
      <span>${n}</span><span>${o === null ? '' : o + (top ? '' : ' → ')}${top ? '' : `<b>${v}</b>`}</span><em>${d}</em>
    </div>`;
  $('upv').innerHTML = `<h3>${top ? 'Вершина достигнута' : 'Какой станет вещь'}</h3>
    ${
      top
        ? `<div class="cmp" style="grid-template-columns:minmax(0,1fr)">${comparisonSide(it)}</div>`
        : `<div class="cmp">${comparisonSide(it)}<svg viewBox="0 0 44 40" aria-hidden="true">
              <path d="M2 13h20V3l20 17-20 17V27H2z" fill="url(#gold)" stroke="#1b0f04" stroke-width="1.500"/>
            </svg>${comparisonSide(nx)}</div>`
    }
    <div class="diff">${row(MAIN_STAT[T.k], a, b, top ? '' : '+' + (b - a), 'st')}${(nx.p || [])
      .map(([i, v]) => {
        const o = it.p?.find(x => x[0] === i),
          n = PROPS[T.k][i];
        return row(
          n[0].toUpperCase() + n.slice(1),
          o ? `+${o[1]}%` : null,
          `+${v}%`,
          top ? '' : o ? `+${v - o[1]}%` : 'новое',
        );
      })
      .join('')}</div>`;
}
