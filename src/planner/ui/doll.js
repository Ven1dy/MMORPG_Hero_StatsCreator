/**
 * Герой со слотами вокруг.
 */
import { $ } from '../../core/dom.js';
import { SLOT_PLACES } from '../../core/slot-places.js';
import { showHero } from './hero-figure/view.js';

export const dollTemplate = `<div class="doll" id="doll">
              <div class="doll-col" data-side="left"></div>
              <div class="fig" role="img" aria-label="Герой в надетой экипировке"></div>
              <div class="doll-col" data-side="right"></div>
              <div class="doll-row" data-side="bottom"></div>
            </div>`;

/* Заполнить слоты и показать героя. cell(слот) - разметка одной ячейки */
export function renderDoll(cell) {
  const box = $('doll');
  for (const [side, slots] of Object.entries(SLOT_PLACES))
    box.querySelector(`[data-side=${side}]`).innerHTML = slots.map(cell).join('');
  showHero(box.querySelector('.fig'));
}
