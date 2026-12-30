/**
 * Мастерская: поиск, вкладки, карточки с числами.
 */
import { FIELDS } from '../../../balance/fields.js';
import { balance, overrideCount } from '../../../balance/overrides.js';
import { CLASSES, CLASS_IDS } from '../../../character/data/classes.js';
import { $ } from '../../../core/dom.js';
import { fieldRow, fieldText } from './field-row.js';
import { TABS, TAB_NOTES } from './tabs.js';
import { duel } from '../../state.js';

/* Больше строк - карточка занимает всю ширину, строки идут колонками */
const LONG_GROUP = 14;

/* Поля для показа: найденные, измененные или одна вкладка */
export const visibleFields = q => {
  if (q)
    return FIELDS.filter(p =>
      (p.s + ' ' + p.n + (p.o ? ' ' + fieldText(p, p.get()) : '')).toLowerCase().includes(q),
    );
  return FIELDS.filter(p => (duel.tab === 'chg' ? p.id in balance.overrides : p.g === duel.tab));
};

export function renderWorkshop() {
  const q = $('wq').value.trim().toLowerCase(),
    n = overrideCount();
  $('wtabs').innerHTML = [...TABS, ['chg', `Изменено: ${n}`]]
    .map(([k, t]) => `<button data-tab="${k}" aria-pressed="${!q && duel.tab === k}">${t}</button>`)
    .join('');
  let L = visibleFields(q);
  const hc = L.some(p => p.cls);
  if (hc && duel.cl) L = L.filter(p => !p.cls || p.cls === duel.cl);
  $('wcl').hidden = !hc;
  $('wcl').innerHTML = [['', 'Все классы'], ...CLASS_IDS.map(c => [c, CLASSES[c].n])]
    .map(([k, t]) => `<button data-cl="${k}" aria-pressed="${duel.cl === k}">${t}</button>`)
    .join('');
  $('wnote').textContent = q ? `Найдено: ${L.length}` : TAB_NOTES[duel.tab] || '';
  const m = new Map();
  for (const p of L) {
    const k = p.s;
    m.has(k) || m.set(k, []);
    m.get(k).push(p);
  }
  $('wgrid2').innerHTML = m.size
    ? [...m]
        .map(
          ([k, a]) => `<div class="gp wc0${a.length > LONG_GROUP ? ' wlong' : ''}" style="--c:${a[0].cls ? CLASSES[a[0].cls].c : '#ffe9bd'}">
              <h3>${k}</h3><div>${a.map(fieldRow).join('')}</div></div>`,
        )
        .join('')
    : `<p class="dv">${q ? 'Такого числа нет. Попробуй другое слово.' : 'Пока все числа исходные. Поменяй любое, и оно появится здесь.'}</p>`;
}
