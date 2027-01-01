/**
 * Ползунок уровня. Он прозрачный и лежит поверх всей панорамы: герой идет за мышью, пальцем и стрелками.
 */
import { $ } from '../../../core/dom.js';
import { renderRoad } from './view.js';
import { renderWays } from '../hero/ways.js';
import { renderSources } from '../sources/view.js';
import { renderSimulator } from '../simulator/view.js';
import { saveState, state } from '../../state.js';

export function bindRoad() {
  $('lv').addEventListener('input', e => {
    state.lv = +e.target.value;
    renderRoad();
    renderSources();
    renderWays();
    renderSimulator();
    saveState();
  });
}
