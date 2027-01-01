/**
 * Запуск вкладки «Арена».
 */
import { $ } from '../core/dom.js';
import { bindCanvas } from './features/arena/canvas.js';
import { bindArena } from './features/arena/playback.js';
import { bindRoomPicker } from './features/arena/room-picker.js';
import { showBalanceMap } from './features/balance-map/open.js';
import { renderBalanceMap } from './features/balance-map/view.js';
import { bindFighters } from './features/fighters/events.js';
import { renderFighters } from './features/fighters/view.js';
import { renderRulebook } from './features/rulebook/view.js';
import { bindTests } from './features/tests/events.js';
import { renderLog } from './features/tests/log.js';
import { renderReport } from './features/tests/view.js';
import { bindVersus } from './features/versus/window.js';
import { bindFields } from './features/workshop/events-fields.js';
import { bindShare } from './features/workshop/events-share.js';
import { bindShop } from './features/workshop/events.js';
import { renderWorkshop } from './features/workshop/view.js';
import { routeDuel } from './route.js';
import { mountDuel } from './shell.js';
import { duel } from './state.js';
import { MAP_HASH, afterFrame, openTab } from '../core/tabs.js';

/* Разделы под ареной заполняются по одному после показа вкладки: вместе они дают долгую раскладку страницы */
async function fillBelow() {
  for (const render of [renderReport, renderLog, renderWorkshop, renderBalanceMap, renderRulebook]) {
    await afterFrame();
    render();
  }
  /* Разделы выше карты заполнились и сдвинули ее */
  if (location.hash === MAP_HASH) showBalanceMap();
}

/* Порядок важен: сначала разметка, потом события, потом первая отрисовка. Вкладка показывается следующим кадром:
   разметка и раскладка вместе - долгая остановка */
export function startDuel() {
  mountDuel();
  bindCanvas();
  bindArena();
  bindRoomPicker();
  bindFields();
  bindShop();
  bindShare();
  bindTests();
  bindFighters();
  bindVersus();
  $('dlive').checked = !!duel.live;
  renderFighters();
  addEventListener('hashchange', routeDuel);
  if (openTab() === 'duel' && document.readyState !== 'complete') routeDuel();
  else afterFrame().then(routeDuel);
  fillBelow();
}
