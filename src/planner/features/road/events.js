/**
 * Ползунок уровня и нажатие на карту.
 */
import { $ } from '../../../core/dom.js';
import { clamp } from '../../../core/math.js';
import { mapGeometry } from './map/view.js';
import { renderRoad } from './view.js';
import { renderSimulator } from '../simulator/view.js';
import { saveState, state } from '../../state.js';

export function bindRoad() {
  $('lv').addEventListener('input', e => {
    state.lv = +e.target.value;
    renderRoad();
    renderSimulator();
    saveState();
  });
  $('map').addEventListener('click', e => {
    const r = $('map').getBoundingClientRect();
    state.lv = clamp(
      Math.round(1 + ((e.clientX - r.left - mapGeometry.pad) / (mapGeometry.W - mapGeometry.pad * 2)) * 49),
      1,
      50,
    );
    renderRoad();
    renderSimulator();
    saveState();
  });
}
