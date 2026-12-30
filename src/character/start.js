/**
 * Запуск вкладки «Герой».
 */
import { bindCharacterEvents } from './actions.js';
import { bindBuilds } from './features/builds/events.js';
import { bindGearTable } from './features/gear-table/view.js';
import { itemTip } from './features/item-card/view.js';
import { renderCharacter } from './render.js';
import { routeCharacter } from './route.js';
import { refreshTexts } from './rules/effect-texts.js';
import { mountCharacter } from './shell.js';
import { bindTips, tipViews } from './ui/tip.js';

/* Порядок важен: сначала тексты и разметка, потом подсказки и события, потом первая отрисовка */
export function startCharacter() {
  refreshTexts();
  mountCharacter();
  tipViews.item = itemTip;
  bindTips();
  bindCharacterEvents();
  bindGearTable();
  bindBuilds();
  addEventListener('hashchange', routeCharacter);
  renderCharacter();
  routeCharacter();
}
