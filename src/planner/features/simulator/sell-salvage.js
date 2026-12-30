/**
 * Разбор и продажа вещей из сумки.
 */
import { addLog } from '../../log.js';
import { resourceText, salvageReturn, sellPrice } from '../../rules/trade.js';
import { state } from '../../state.js';

export function salvage(list) {
  const t = { ore: 0, hide: 0, ess: 0, cry: 0 };
  for (const it of list) {
    const b = salvageReturn(it);
    for (const k in t) t[k] += b[k];
  }
  for (const k in t) state.res[k] += t[k];
  state.bag = state.bag.filter(x => !list.includes(x));
  addLog(`Разобрано: ${list.length}. Получено ${resourceText(t) || '0 ресурсов'}`);
}

export function sell(list) {
  const g = list.reduce((a, x) => a + sellPrice(x), 0);
  state.res.gold += g;
  state.bag = state.bag.filter(x => !list.includes(x));
  addLog(`Продано: ${list.length}. Получено ${g} золота`);
}
