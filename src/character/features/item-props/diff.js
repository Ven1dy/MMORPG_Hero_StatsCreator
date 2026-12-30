/**
 * Панель «Было - стало»: чем герой после изменения отличается от прежнего.
 */
import { panel } from './panel-state.js';
import { diffHeroes } from '../../rules/compare.js';
import { $ } from '../../../core/dom.js';
import { formatNumber } from '../../../core/text.js';

/* Бонусы сетов, фишки и имморталки: в числах героя их не видно */
const effectsOf = R => [
  ...R.bon.map(([name, n, text]) => `${name}, ${n} предм.: ${text}`),
  ...R.items.filter(x => x.imm).map(x => `${x.n}: ${x.imm[1]}`),
];

export function compareHeroes(A, B) {
  const a = effectsOf(A),
    b = effectsOf(B);
  return {
    rows: diffHeroes(A, B),
    effects: [
      ...b.filter(x => !a.includes(x)).map(x => ['+', x]),
      ...a.filter(x => !b.includes(x)).map(x => ['-', x]),
    ],
  };
}

const row = ({ id, name, from, to, delta, unit }) => `<li data-tip="stat:${id}">
    <span>${name}</span><i>${formatNumber(from)} → ${formatNumber(to)}${unit}</i><b class="${delta > 0 ? 'ipup' : 'ipdown'}">${delta > 0 ? '+' : '-'}${formatNumber(Math.abs(delta))}${unit}</b>
  </li>`;

const effect = ([sign, text]) =>
  `<li class="ipfx"><b class="${sign === '+' ? 'ipup' : 'ipdown'}">${sign === '+' ? '+ Появится' : '- Пропадет'}</b><span>${text}</span></li>`;

const body = ({ rows, effects }) =>
  rows.length || effects.length
    ? `<ul>${rows.map(row).join('')}${effects.map(effect).join('')}</ul>`
    : '<p>Характеристики героя не меняются.</p>';

/* try_ - примерка под указателем: { label, rows, effects }; без нее виден итог последнего изменения */
export function renderDiff(try_) {
  const x = try_ || panel.last,
    box = $('ipdiff');
  box.innerHTML = `<h3>Было - стало</h3>
    <p class="iptop">${x ? `${try_ ? 'Если выбрать' : 'Последнее изменение'}: <b>${x.label}</b>` : 'Наведи на кнопку или нажми ее: здесь появится, что изменилось у героя.'}</p>
    ${x ? body(x) : ''}`;
  box.scrollTop = 0;
}
