/**
 * Герой со слотами вокруг: общий вид для «Симулятора» и «Персонажа».
 */
import { $ } from '../../core/dom.js';
import { SLOT_PLACES } from '../../core/slot-places.js';
import { showHero } from './hero-figure/view.js';

/* Разметка героя раздела name */
export const dollTemplate = name => `<div class="doll" id="doll-${name}">
              <div class="doll-col" data-side="left"></div>
              <div class="fig" role="img" aria-label="Герой в надетой экипировке"></div>
              <div class="doll-col" data-side="right"></div>
              <div class="doll-row" data-side="bottom"></div>
            </div>`;

/* Заполнить слоты и показать героя. cell(слот) - разметка одной ячейки */
export function renderDoll(name, cell) {
  const box = $('doll-' + name);
  for (const [side, slots] of Object.entries(SLOT_PLACES))
    box.querySelector(`[data-side=${side}]`).innerHTML = slots.map(cell).join('');
  showHero(name, box.querySelector('.fig'));
}
