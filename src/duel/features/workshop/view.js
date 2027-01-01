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

/* Больше строк - группа идет полосой на всю ширину. Если таких групп большинство, полосами идут все */
const LONG_GROUP = 6;

/* Поля для показа: найденные, измененные или одна вкладка */
export const visibleFields = q => {
  if (q)
    return FIELDS.filter(p =>
      (p.s + ' ' + p.n + (p.o ? ' ' + fieldText(p, p.get()) : '')).toLowerCase().includes(q),
    );
  return FIELDS.filter(p => (duel.tab === 'chg' ? p.id in balance.overrides : p.g === duel.tab));
};

/* Другой раздел, класс или поиск: показать с начала */
export function showWorkshop() {
  renderWorkshop();
  $('wscroll').scrollTop = 0;
}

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
  $('wnote').hidden = !$('wnote').textContent;
  const m = new Map();
  for (const p of L) {
    const k = p.s;
    m.has(k) || m.set(k, []);
    m.get(k).push(p);
  }
  const long = [...m.values()].filter(a => a.length > LONG_GROUP).length,
    allLong = long * 2 > m.size;
  $('wgrid2').innerHTML = m.size
    ? [...m]
        .map(
          ([k, a]) => `<div class="gp wc0${allLong || a.length > LONG_GROUP ? ' wlong' : ''}" style="--c:${a[0].cls ? CLASSES[a[0].cls].c : '#ffe9bd'}">
              <h3>${k}</h3><div>${a.map(fieldRow).join('')}</div></div>`,
        )
        .join('')
    : `<p class="dv">${q ? 'Такого числа нет. Попробуй другое слово.' : 'Пока все числа исходные. Поменяй любое, и оно появится здесь.'}</p>`;
}
