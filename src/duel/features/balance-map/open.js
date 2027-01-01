/**
 * Переход к карте баланса по ссылке с другой вкладки сайта.
 */
import { tabActions } from '../../../character/ui/tabs.js';
import { $ } from '../../../core/dom.js';

export function showBalanceMap() {
  tabActions.tab('checks', 'map');
  $('checks').scrollIntoView({ behavior: 'instant' });
}
