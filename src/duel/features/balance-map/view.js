/**
 * Таблица карты баланса и вывод под ней.
 */
import { CLASSES } from '../../../character/data/classes.js';
import { $ } from '../../../core/dom.js';
import { percent } from '../../../core/text.js';
import { MAP_COLUMNS, MAP_PAIRS, balanceMap } from './run.js';

export function renderBalanceMap() {
  $('dmap').innerHTML = `<div class="dt0">
      <table>
        <thead>
          <tr>
            <th>
            </th>
            ${MAP_COLUMNS.map(c => `<th>${c[0]}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${MAP_PAIRS.map(
            ([a, b], i) => `<tr>
                <th>${CLASSES[a].n} против ${b === 'm' ? 'мага' : 'лучника'}</th>
                ${MAP_COLUMNS.map((c, j) => {
                  const v = balanceMap.shares?.[i]?.[j];
                  if (v === undefined) return `<td class="w">${balanceMap.shares ? '...' : ''}</td>`;
                  const w = v >= 0.5 ? a : b,
                    d = Math.abs(v - 0.5) * 2;
                  return `<td style="--c:${CLASSES[w].c};--d:${Math.round(8 + d * 62)}%">
                      <b>${percent(Math.max(v, 1 - v))}</b><span>${d < 0.1 ? 'поровну' : CLASSES[w].n.toLowerCase()}</span>
                    </td>`;
                }).join('')}
              </tr>`,
          ).join('')}
        </tbody>
      </table>
    </div>`;
  renderMapVerdict();
}

/* Вывод под картой: где самый большой перекос */
export function renderMapVerdict() {
  if (balanceMap.shares?.flat().length === 18) {
    const L = [];
    MAP_PAIRS.forEach(([a, b], i) =>
      MAP_COLUMNS.forEach((c, j) =>
        L.push([
          Math.abs(balanceMap.shares[i][j] - 0.5),
          balanceMap.shares[i][j] >= 0.5 ? a : b,
          balanceMap.shares[i][j] >= 0.5 ? b : a,
          c[0],
          balanceMap.shares[i][j],
        ]),
      ),
    );
    L.sort((x, y) => y[0] - x[0]);
    const bad = L.filter(x => x[0] > 0.15),
      t = L[0];
    $('dmv').className = 'dv' + (bad.length ? ' bad' : '');
    $('dmv').innerHTML = bad.length
      ? `<b>Перекос в ${bad.length} из 18 клеток.</b> Самый большой: ${t[3]}, ${CLASSES[t[1]].n.toLowerCase()} побеждает ${t[2] === 'w' ? 'воина' : t[2] === 'm' ? 'мага' : 'лучника'} в ${percent(Math.max(t[4], 1 - t[4]))} боев.`
      : '<b>Перекосов нет:</b> ни один класс не выигрывает чаще 65% боев.';
  } else {
    $('dmv').className = 'dv';
    $('dmv').textContent = balanceMap.shares
      ? 'Считаю...'
      : '18 проверок по 200 боев, займет несколько секунд.';
  }
  if (balanceMap.shares && balanceMap.stale)
    $('dmv').innerHTML = '<b>Числа изменились, карта старая.</b> Посчитай заново.';
}
