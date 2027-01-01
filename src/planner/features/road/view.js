/**
 * Раздел «Путь 1-50»: панорама с героем на выбранном уровне.
 */
import { $ } from '../../../core/dom.js';
import { drawMap } from './map/view.js';
import { state } from '../../state.js';

export function renderRoad() {
  $('lv').value = state.lv;
  drawMap();
}
