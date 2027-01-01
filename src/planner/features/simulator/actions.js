/**
 * Кнопки раздела «Персонаж и лут».
 */
import { ITEMS } from '../../data/items.js';
import { runLoot } from './loot.js';
import { salvageAll } from './salvage-all.js';
import { salvage, sell } from './sell-salvage.js';
import { renderBulkButtons } from './view.js';
import { addLog } from '../../log.js';
import { findItem, takeOff, wearItem, wornSlot } from '../../rules/equip.js';
import { insertStone, sharpen } from '../../rules/treatments.js';
import { state } from '../../state.js';

export const simulatorActions = {
  /* добыть n раз */ go(v) {
    runLoot(+v);
  },
  /* вид, семейство, редкость и вес для крафта */ ci(v) {
    state.ci = +v;
  },
  ck(v) {
    state.ci = ITEMS.findIndex(x => x.k === +v);
  },
  rar(v) {
    state.cq = +v;
  },
  w(v) {
    state.cw = +v;
  },
  /* выбранная вещь и что с ней сделать */ it(v) {
    state.sel = +v;
    state.ft = null;
  },
  wear() {
    wearItem(findItem(state.sel));
  },
  off() {
    takeOff(wornSlot(findItem(state.sel)));
  },
  salv() {
    salvage([findItem(state.sel)]);
    state.sel = state.gs = null;
  },
  sell() {
    sell([findItem(state.sel)]);
    state.sel = state.gs = null;
  },
  bulk(v) {
    if (v === 'all') return salvageAll(renderBulkButtons);
    const l = state.bag.filter(x => x.q < 3);
    v === 'salv' ? salvage(l) : sell(l);
  },
  /* работа мастера: заточить оружие, вставить камень */ sh(v) {
    sharpen(findItem(state.sel), +v);
  },
  ins(v) {
    insertStone(findItem(state.sel), v);
  },
  gather() {
    state.res.ore += 300;
    state.res.hide += 300;
    state.res.ess += 300;
    addLog('Добыто по 300 руды, кожи и эссенции');
  },
};
