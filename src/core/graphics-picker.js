/**
 * Список "Графика" рядом с 3D-сценами: разметка и общий обработчик. Все списки на странице показывают один выбор.
 */
import { GRAPHICS, graphics, onGraphics, setGraphics } from './graphics.js';

const options = () =>
  Object.entries(GRAPHICS)
    .map(([k, g]) => `<option value="${k}"${k === graphics().mode ? ' selected' : ''}>${g.name}</option>`)
    .join('');

export const graphicsPicker = () => `<label class="gfxpick">Графика <select data-gfx>${options()}</select></label>`;

/* Один обработчик на страницу, запускается из main.js */
export function bindGraphics() {
  document.addEventListener('change', e => {
    if (e.target.matches?.('[data-gfx]')) setGraphics(e.target.value);
  });
  onGraphics(g => document.querySelectorAll('[data-gfx]').forEach(x => (x.value = g.mode)));
}
