/**
 * Строка мастерской: имя, число, кнопки.
 */
import { balance, overrideCount } from '../../../balance/overrides.js';
import { icon } from '../../../character/ui/icon.js';
import { $ } from '../../../core/dom.js';
import { formatNumber } from '../../../core/text.js';

/* Значение поля для показа и для ввода */
export const fieldText = (p, v) =>
  p.o ? p.o.find(x => x[0] === v)?.[1] : formatNumber(v) + (p.u && p.u !== '%' ? ' ' + p.u : p.u);

export const inputValue = v => String(Math.round(v * 100) / 100);

/* Приписка под именем поля */
export const fieldNote = p => {
  const ch = p.id in balance.overrides,
    a = p.sec ? `Celestial +${formatNumber(p.get() * 9)}${p.u}` : p.note || '';
  return (ch ? `<em>было ${fieldText(p, p.def)}</em>` : '') + (a ? `<span>${a}</span>` : '');
};

/* Список, если поле выбирается из вариантов, иначе число с кнопками минус и плюс */
export const fieldInput = p =>
  p.o
    ? `<select id="r-${p.id}" data-v="${p.id}">${p.o.map(([v, t]) => `<option value="${v}"${v === p.get() ? ' selected' : ''}>${t}</option>`).join('')}</select>`
    : `<div class="stp">
        <button data-s="${p.id}:-1" aria-label="Меньше: ${p.n}">-</button><input id="r-${p.id}" data-v="${p.id}" type="number" inputmode="decimal" step="any" value="${inputValue(p.get())}"><i>${p.u}</i><button data-s="${p.id}:1" aria-label="Больше: ${p.n}">+</button>
      </div>`;

/* Строка с одним числом */
export const fieldRow = p => `<div class="field-row${p.id in balance.overrides ? ' chg' : ''}" data-row="${p.id}">
    <label for="r-${p.id}">${p.n}<small>${fieldNote(p)}</small></label>${fieldInput(p)}<button class="rst" data-reset="${p.id}" aria-label="Вернуть исходное: ${p.n}" title="Вернуть исходное">${icon('@return-arrow')}</button>
  </div>`;

/* Обновить одну строку, не трогая остальные: курсор остается в поле */
export function updateRow(p) {
  const e = document.querySelector(`[data-row="${p.id}"]`);
  if (e) {
    e.classList.toggle('chg', p.id in balance.overrides);
    e.querySelector('small').innerHTML = fieldNote(p);
  }
  const b = $('wtabs').querySelector('[data-tab="chg"]');
  if (b) b.textContent = `Изменено: ${overrideCount()}`;
}
