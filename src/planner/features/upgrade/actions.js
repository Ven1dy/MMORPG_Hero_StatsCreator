/**
 * Кнопки мастера: выбор, оплата, выдача для пробы.
 */
import { $ } from '../../../core/dom.js';
import { ITEMS } from '../../data/items.js';
import { MAIN_STAT } from '../../data/props.js';
import { QUALITY } from '../../data/quality.js';
import { master } from './view.js';
import { addLog } from '../../log.js';
import { renderAll } from '../../render.js';
import { itemPower } from '../../rules/power.js';
import { missingResources, raiseTo, upgradeCost, upgradeItem, upgradeTarget } from '../../rules/upgrade.js';
import { state } from '../../state.js';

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
  state.fid = it.id;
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

/* Открыть мастера с этой вещью */
export const openUpgrade = id => {
  state.fid = id;
  state.ft = null;
  renderAll();
  $('up').scrollIntoView();
  return false;
};

export const upgradeActions = {
  gup() {
    return openUpgrade(state.worn[state.gs].id);
  },
  toup() {
    return openUpgrade(state.sel);
  },
  fit(v) {
    state.fid = +v;
    state.ft = null;
  },
  ft(v) {
    state.fid = upgradeItem().id;
    state.ft = +v;
  },
  rise() {
    payAndRaise();
  },
  grant() {
    grantMissing();
  },
};
