/**
 * Каркас вкладки: порядок разделов.
 */
import { $ } from '../core/dom.js';
import { arenaTemplate } from './features/arena/template.js';
import { balanceMapTemplate } from './features/balance-map/template.js';
import { rulebookTemplate } from './features/rulebook/template.js';
import { testsTemplate } from './features/tests/template.js';
import { workshopTemplate } from './features/workshop/template.js';

export function mountDuel() {
  $('duel').innerHTML = [
    arenaTemplate,
    workshopTemplate,
    testsTemplate,
    balanceMapTemplate,
    rulebookTemplate,
  ].join('');
}
