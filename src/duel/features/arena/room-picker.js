/**
 * Список "Место боя" под боем: место боя для живой 3D-сцены. Выбор хранится в настройках арены.
 */
import { live } from './live/state.js';
import { $ } from '../../../core/dom.js';
import { THEMES, themeOf } from '../../../stage3d/arena/themes/index.js';
import { duel, saveDuel } from '../../state.js';

/* Список с выбранной ареной. В старой записи поля room нет, тогда выбран зал */
export const roomPicker = () =>
  `<label class="gfxpick" id="droomp">Место боя <select id="droom">${THEMES.map(
    t => `<option value="${t.id}"${t === themeOf(duel.room) ? ' selected' : ''}>${t.name}</option>`,
  ).join('')}</select></label>`;

/* Новое место строится рядом с прежним, бой в это время продолжается */
export function bindRoomPicker() {
  $('droom').onchange = e => {
    duel.room = themeOf(e.target.value).id;
    saveDuel();
    live.scene?.setRoom(duel.room);
  };
}

/* Без 3D бой идет на снимках в одном зале, выбирать нечего */
export const hideRoomPicker = () => ($('droomp').hidden = true);
