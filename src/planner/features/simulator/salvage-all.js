/**
 * «Разобрать все»: вся сумка, включая редкие вещи. Вернуть их нельзя, поэтому нужен второй щелчок.
 */
import { salvage } from './sell-salvage.js';
import { findItem } from '../../rules/equip.js';
import { state } from '../../state.js';

/* Сколько кнопка ждет второго щелчка и какой повтор считается случайным двойным щелчком, мс */
export const ASK_TIME = 4000;
export const DOUBLE_CLICK = 400;

/* Вопрос задан: когда и о каких вещах. В сохранение не попадает */
let asked = null;

const bagIds = () => state.bag.map(x => x.id).join();

/* Сумка изменилась - прежнее согласие не годится */
export const isAsking = () => !!asked && asked.ids === bagIds() && Date.now() - asked.at < ASK_TIME;

/* Первый щелчок спрашивает, второй разбирает. late вызывается, когда время на ответ вышло */
export function salvageAll(late) {
  if (!state.bag.length) return;
  if (!isAsking()) {
    clearTimeout(asked?.timer);
    const timer = setTimeout(() => {
      asked = null;
      late();
    }, ASK_TIME);
    asked = { ids: bagIds(), at: Date.now(), timer };
    return;
  }
  if (Date.now() - asked.at < DOUBLE_CLICK) return;
  clearTimeout(asked.timer);
  asked = null;
  salvage(state.bag);
  /* выбранная вещь могла быть в сумке, надетая остается выбранной */
  if (!findItem(state.sel)) state.sel = null;
}
