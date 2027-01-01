/**
 * Кнопки мастера: открыть и закрыть, выбор качества, оплата, выдача для пробы.
 */
import { $ } from '../../../core/dom.js';
import { ITEMS } from '../../data/items.js';
import { MAIN_STAT } from '../../data/props.js';
import { QUALITY } from '../../data/quality.js';
import { master } from './view.js';
import { addLog } from '../../log.js';
import { renderAll } from '../../render.js';
import { itemPower } from '../../rules/power.js';
import { firstToUpgrade, missingResources, raiseTo, upgradeCost, upgradeItem, upgradeTarget } from '../../rules/upgrade.js';
import { state } from '../../state.js';
import { hideTip } from '../../../items/tip.js';

/* Оплатить и поднять качество */
export function payAndRaise() {
  const it = upgradeItem();
  if (!it) return;
  const q = upgradeTarget(it),
    c = upgradeCost(it, q);
  if (q <= it.q || missingResources(c).length) return;
  const a = itemPower(it);
  for (const k in c) state.res[k] -= c[k];
  Object.assign(it, raiseTo(it, q));
  state.ft = null;
  master.message = `Готово: ${it.n}. ${MAIN_STAT[ITEMS[it.t].k]} ${a} → ${itemPower(it)}.`;
  addLog(`Улучшено до ${QUALITY[q].n}: ${it.n}`);
}

/* Выдать недостающее, чтобы попробовать улучшение */
export function grantMissing() {
  const it = upgradeItem();
  if (!it) return;
  const c = upgradeCost(it, upgradeTarget(it));
  for (const k in c) state.res[k] = Math.max(state.res[k], c[k]);
  addLog('Выданы ресурсы для пробы улучшения');
}

/* Показать мастера на экране. Карточка вещи закрывается, чтобы его не заслонять */
function openMaster() {
  master.open = true;
  state.ft = null;
  hideTip('item');
  renderAll();
  $('up').scrollIntoView({ block: 'nearest' });
  return false;
}

/* Ссылка #up из прежних версий: мастер открывается с выбранной вещью или с первой подходящей */
export function masterByLink() {
  if (location.hash !== '#up') return;
  state.sel = (upgradeItem() ?? firstToUpgrade())?.id ?? null;
  master.open = true;
}

export const upgradeActions = {
  toup() {
    return openMaster();
  },
  leave() {
    master.open = false;
  },
  ft(v) {
    state.ft = +v;
  },
  rise() {
    payAndRaise();
  },
  grant() {
    grantMissing();
  },
};
