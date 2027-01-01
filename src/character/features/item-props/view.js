/**
 * Раздел «Настройка вещи»: слоты, качество, вид, тип брони, места характеристик и особое свойство.
 */
import { changedSlots } from './actions.js';
import { armorHtml } from './armor.js';
import { compareHeroes, renderDiff } from './diff.js';
import { panel } from './panel-state.js';
import { placesHtml } from './places.js';
import { wholeHero } from './preview.js';
import { specialsHtml } from './specials.js';
import { renderGrowth } from '../growth/view.js';
import { variantChips } from '../item-card/variants.js';
import { QUALITY } from '../../data/quality.js';
import { SLOT_BY_ID } from '../../data/slots.js';
import { hero, slotsFor } from '../../state.js';
import { totals } from '../../totals.js';
import { slotCell } from '../../ui/slot-cell.js';
import { qualityGem } from '../../ui/quality-gem.js';
import { $ } from '../../../core/dom.js';
import { byPlace } from '../../../core/slot-places.js';
import { plural } from '../../../core/text.js';

/* Две серьги и два кольца различаются номером */
const slotName = s => SLOT_BY_ID[s][1] + (/\d$/.test(s) ? ' ' + s.slice(-1) : '');

const headHtml = it => `<div class="iphead" style="--c:${QUALITY[it.q][1]}">
    ${slotCell(it.s, { tag: 'span', more: ' big' })}
    <div>
      <h3>${it.n}</h3>
      <p>${slotName(it.s)}, ${it.l} уровень, <b>${QUALITY[it.q][0]}</b></p>
      ${it.kind ? `<p>${it.kind}</p>` : ''}
      ${it.dur ? '' : '<p>Вещь сломана и сейчас ничего не дает. Сравнение считает ее целой.</p>'}
    </div>
  </div>
  <div class="iq" role="group" aria-label="Качество вещи">
    ${QUALITY.map((x, i) => `<button data-c="iq:${i}:${it.s}" data-say="Качество ${x[0]}" aria-pressed="${i === it.q}" title="${x[0]}" aria-label="${x[0]}">${qualityGem(i)}</button>`).join('')}
  </div>`;

function resetHtml(it) {
  const changed = changedSlots(),
    n = changed.length,
    items = `${n} ${plural(n, 'вещь', 'вещи', 'вещей')}`;
  return `<div class="ipreset">
      <button class="btn" data-c="propreset:${it.s}" data-say="Стандартная вещь"${changed.includes(it.s) ? '' : ' disabled'}>Сбросить эту вещь</button>
      <button class="btn" data-c="propresetall" data-say="Сброс всех вещей"${n ? '' : ' disabled'}>${panel.confirm && n ? `Точно сбросить ${items}?` : `Сбросить все вещи${n ? ': ' + n : ''}`}</button>
      <p>Сброс возвращает стандартные характеристики и тип брони, убирает особое свойство. Качество и вид вещи остаются.</p>
    </div>`;
}

/* Сменился слот или класс: списки закрываются. Нажата кнопка раздела: считается итог */
function updatePanel(it) {
  if (panel.slot !== it.s || panel.cls !== it.c) panel.open = -1;
  if (panel.cls !== it.c) panel.last = null;
  if (!changedSlots().length) panel.confirm = false;
  panel.slot = it.s;
  panel.cls = it.c;
  if (!panel.pending) return;
  const { before, label } = panel.pending;
  panel.last = { label, ...compareHeroes(before, wholeHero()) };
  panel.pending = null;
}

export function renderItemProps() {
  const it = totals.items.find(x => x.s === hero.sel) || totals.items.find(x => x.s === 'weapon'),
    changed = changedSlots();
  updatePanel(it);
  $('ipslots').innerHTML = byPlace(slotsFor(hero.cls))
    .map(
      s =>
        `<span class="ipslot">${slotCell(s, {
          name: slotName(s) + (changed.includes(s) ? ', настроена вручную' : ''),
          more: s === it.s ? ' sel' : '',
          attrs: `data-c="sel:${s}" aria-pressed="${s === it.s}"`,
        })}${changed.includes(s) ? '<i class="ipmark" title="Настроена вручную"></i>' : ''}</span>`,
    )
    .join('');
  $('ipitem').innerHTML = `${headHtml(it)}
    ${variantChips(it)}
    ${armorHtml(it)}
    ${placesHtml(it)}
    ${specialsHtml(it)}
    ${resetHtml(it)}`;
  renderDiff();
  renderGrowth(it.s);
}
