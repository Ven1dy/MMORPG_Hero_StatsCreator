/**
 * Итог тысячи боев: кто сильнее и из чего сложился последний бой.
 */
import { overrideCount } from '../../../balance/overrides.js';
import { $ } from '../../../core/dom.js';
import { formatFixed, formatNumber, percent } from '../../../core/text.js';
import { arena } from '../arena/arena-state.js';
import { tests } from './run.js';
import { duel } from '../../state.js';
import { fighterColor, fighterName } from '../../ui/look.js';

/* Чем боец нанес урон */
export const damageBars = (st, i) => {
  const e = Object.entries(st.dmg)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5),
    mx = e[0]?.[1] || 1,
    all = e.reduce((a, b) => a + b[1], 0) || 1;
  return `<div class="dsrc" style="--c:${fighterColor(duel.f[i])}">
      <h3>${fighterName(i)}</h3>
      ${e.map(([n, v]) => `<p><span>${n}</span><i><u style="width:${(v / mx) * 100}%"></u></i><b>${formatFixed(Math.round(v))}</b></p>`).join('')}<small>Промахов ${st.miss} из ${st.hit}, критов ${st.crit}, вылечено ${formatFixed(Math.round(st.heal))}, в контроле ${formatNumber(st.ctl)} с</small>
    </div>`;
};

/* Полоса побед */
export const winBar = M => `<div class="dwin">
    <div>
      <b>${percent(M.w[0] / M.n)}</b><span>${fighterName(0)}</span>
    </div>
    <i><u style="width:${M.p * 100}%;--c:${fighterColor(duel.f[0])}"></u><s style="--c:${fighterColor(duel.f[1])}"></s></i>
    <div>
      <b>${percent(M.w[1] / M.n)}</b><span>${fighterName(1)}</span>
    </div>
  </div>`;

export const verdict = (w, sure) =>
  sure <= 0.05
    ? 'Почти поровну.'
    : sure <= 0.15
      ? `${fighterName(w)} чуть сильнее.`
      : sure <= 0.35
        ? `${fighterName(w)} заметно сильнее.`
        : `${fighterName(w)} почти не проигрывает.`;

export const originalNote = () =>
  overrideCount() && tests.result.o != null
    ? `На исходных числах было ${percent(tests.result.o)} на ${percent(1 - tests.result.o)}.`
    : '';

/* Итог в разделе «Тысяча боев» */
export const resultHtml = () => {
  const sure = Math.abs(tests.result.p - 0.5),
    w = tests.result.p >= 0.5 ? 0 : 1,
    was = originalNote();
  return (
    winBar(tests.result) +
    `<p class="dv ${sure > 0.15 ? 'bad' : ''}">
        <b>${verdict(w, sure)}</b> Средний бой ${formatNumber(tests.result.t)} с, победитель остается с ${percent(tests.result.hp)} здоровья.${tests.result.w[2] ? ` Ничьих ${tests.result.w[2]}.` : ''} ${was}</p>`
  );
};

/* Короткий итог в нижней полосе мастерской */
export const barHtml = () => {
  const p = tests.result.p,
    was = originalNote();
  return `<span>${fighterName(0)} <b>${percent(tests.result.p)}</b></span><i><u style="width:${p * 100}%;--c:${fighterColor(duel.f[0])}"></u><s style="--c:${fighterColor(duel.f[1])}"></s>${was ? `<em style="left:${tests.result.o * 100}%" title="Исходные числа"></em>` : ''}</i><span><b>${percent(1 - tests.result.p)}</b> ${fighterName(1)}</span><small>${was || `Бой в среднем ${formatNumber(tests.result.t)} с.`}</small>`;
};

export function renderReport() {
  let h = '',
    b = '';
  if (tests.result) {
    h = resultHtml();
    b = barHtml();
  } else {
    h = `<p class="dv">${tests.busy ? 'Считаю тысячу боев...' : 'Нажми «1000 боев» в мастерской или на этой кнопке.'}</p>${tests.busy ? '' : '<button class="btn main" data-run="1"><span>1000 боев</span></button>'}`;
    b = `<small>${tests.busy ? 'Считаю...' : 'Числа изменились. Нажми «1000 боев».'}</small>`;
  }
  if (arena.over && arena.fight)
    h += `<h3 class="bh">Из чего сложился последний бой</h3>
      <div class="dsrcs">${damageBars(arena.fight.st[0], 0)}${damageBars(arena.fight.st[1], 1)}</div>`;
  $('dmany').innerHTML = h;
  $('wres').innerHTML = b;
}
