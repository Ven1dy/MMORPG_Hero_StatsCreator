/**
 * Раздел «Персонаж и лут»: порядок отрисовки.
 */
import { $ } from '../../../core/dom.js';
import { SOURCES } from '../../data/sources.js';
import { renderBag, renderWorn } from './bag.js';
import { renderCraftPrice, renderDropChances } from './chances.js';
import { craftOptions, endgameNote, levelOptions } from './options.js';
import { isAsking } from './salvage-all.js';
import { state } from '../../state.js';

export const renderSourceTabs = () => {
  $('ssrc').innerHTML = SOURCES.map(
    s =>
      `<button data-src="${s.id}" aria-pressed="${s.id === state.src}"><i class="ra ra-${s.i}"></i>${s.s}</button>`,
  ).join('');
};

/* Кнопки «убить моба», «x5», «x10» */
export const renderGoButtons = () => {
  const s = SOURCES.find(x => x.id === state.src),
    m = state.src === 'mob';
  $('sgo').innerHTML =
    `<button class="btn main" data-go="1"><i class="ra ra-${s.i}"></i>${s.go}</button><button class="btn" data-go="${m ? 50 : 5}">x${m ? 50 : 5}</button><button class="btn" data-go="${m ? 500 : 10}">x${m ? 500 : 10}</button>`;
};

export const renderLootLog = () => {
  $('log').innerHTML = state.log.map(() => '<li></li>').join('');
  [...$('log').children].forEach((li, i) => (li.textContent = state.log[i]));
};

export const renderBulkButtons = () => {
  const all = state.bag.length,
    low = state.bag.filter(x => x.q < 3).length,
    ask = isAsking(),
    focused = document.activeElement?.dataset?.bulk === 'all';
  $('bulk').innerHTML =
    `<span>Ниже Magic: <b>${low}</b></span><button class="btn" data-bulk="salv" aria-label="Разобрать все ниже Magic: ${low}" ${low ? '' : 'disabled'}><i class="ra ra-recycle"></i>Разобрать ниже Magic</button><button class="btn" data-bulk="sell" aria-label="Продать все ниже Magic: ${low}" ${low ? '' : 'disabled'}><i class="ra ra-gold-bar"></i>Продать</button><button class="btn${ask ? ' bulk-sure' : ''}" data-bulk="all" aria-label="${ask ? 'Нажми еще раз, чтобы разобрать' : 'Разобрать'} всю сумку: ${all}" ${all ? '' : 'disabled'}><i class="ra ra-recycle"></i><span class="bulk-two"><em>Разобрать все</em><em>Точно разобрать ${all}?</em></span></button><button class="btn" data-gather="1"><i class="ra ra-mine-wagon"></i>Ресурсы +300</button>`;
  /* вопрос снят по времени: фокус остается на кнопке */
  if (focused) $('bulk').querySelector('[data-bulk="all"]').focus({ preventScroll: true });
};

/* Весь раздел «Персонаж и лут» */
export function renderSimulator() {
  const end = state.src === 'hard' || state.src === 'boss',
    craft = state.src === 'craft';
  renderSourceTabs();
  $('sopt').innerHTML = craft ? craftOptions() : end ? endgameNote() : levelOptions();
  renderGoButtons();
  if (craft) renderCraftPrice();
  else renderDropChances();
  renderLootLog();
  renderBag();
  renderBulkButtons();
  renderWorn();
}
