/**
 * Запуск вкладки «Герой».
 */
import { bindCharacterEvents } from './actions.js';
import { adviceTip } from './features/best-item/tip.js';
import { bossTip } from './features/boss-items/tip.js';
import { weaponTip } from './features/weapons/tip.js';
import { bindBuilds } from './features/builds/events.js';
import { bindLinkBar } from './features/builds/link-view.js';
import { bindGearTable } from './features/gear-table/view.js';
import { itemTip } from './features/item-card/view.js';
import { openCharacter } from './render.js';
import { routeCharacter } from './route.js';
import { refreshTexts } from './rules/effect-texts.js';
import { mountCharacter } from './shell.js';
import { bindTips, tipViews } from '../items/tip.js';
import { onFirstShow } from '../core/tabs.js';

/* Порядок важен: сначала тексты и разметка, потом подсказки и события, потом первая отрисовка */
export function startCharacter() {
  refreshTexts();
  mountCharacter();
  tipViews.item = itemTip;
  tipViews.boss = bossTip;
  tipViews.arm = weaponTip;
  tipViews.advice = adviceTip;
  bindTips();
  bindCharacterEvents();
  bindGearTable();
  bindBuilds();
  bindLinkBar();
  addEventListener('hashchange', routeCharacter);
  onFirstShow('char', openCharacter);
  routeCharacter();
}
