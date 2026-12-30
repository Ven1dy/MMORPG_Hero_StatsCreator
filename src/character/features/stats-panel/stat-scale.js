/**
 * Шкала в подсказке характеристики: линия роста, точка "сейчас" и числа под делениями.
 */

/* Линия растянута по ширине подсказки, толщину ей задает vector-effect */
const pathOf = line => line.map(([x, y], i) => `${i ? 'L' : 'M'}${(x * 100).toFixed(2)} ${(100 - y * 100).toFixed(2)}`).join('');

const row = (name, cells, kind = '') => `<div class="stline${kind}"><span>${name}</span>${cells.map(x => `<b>${x}</b>`).join('')}</div>`;

export function statScale(s) {
  if (!s) return '';
  const path = pathOf(s.line),
    [x, y] = s.dot;
  return `<h5>Как растет<small>сейчас ${s.now}</small></h5>
    <div class="stscale" style="--n:${s.ticks.length}">
      <div class="stplot" aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path class="starea" d="${path}V100H${(s.line[0][0] * 100).toFixed(2)}Z"/>
          <path class="stcurve" d="${path}" vector-effect="non-scaling-stroke"/>
        </svg>
        <i style="left:${(x * 100).toFixed(1)}%;top:${(100 - y * 100).toFixed(1)}%"></i>
      </div>
      ${row(s.axis, s.ticks, ' staxis')}
      ${s.rows.map(([name, cells]) => row(name, cells)).join('')}
    </div>
    ${s.note ? `<p class="stnote">${s.note}</p>` : ''}`;
}
