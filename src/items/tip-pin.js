/**
 * Щелчок по вещи: на любой вкладке закрепляет ее карточку с кнопками. Одно правило для всех ячеек с data-tip слоя item.
 */
import { homeOf, tipView, TIP_HOSTS } from './tip-show.js';

/* Вещь под щелчком: { key, home, keyboard, solo } или null. Строки внутри карточки - не вещи */
export function pinTarget(e) {
  const el = e.target.closest?.('[data-tip]'),
    v = el && tipView(el.dataset.tip);
  if (v?.layer !== 'item' || !el.closest(TIP_HOSTS)) return null;
  /* detail 0 - нажатие с клавиатуры */
  return { key: el.dataset.tip, home: homeOf(el), keyboard: e.detail === 0, solo: !!v.solo };
}

/* toggle(key, home, keyboard) открывает или закрывает карточку.
   Щелчок сначала выполняет действие кнопки, и экран перерисовывается, поэтому вещь запоминается до него, а карточка открывается после */
export function bindPin(toggle) {
  let hit = null;
  const open = () => {
    if (hit) toggle(hit.key, hit.home, hit.keyboard);
    hit = null;
  };
  addEventListener(
    'click',
    e => {
      hit = pinTarget(e);
      if (!hit?.solo) return;
      e.stopPropagation();
      open();
    },
    true,
  );
  addEventListener('click', open);
}
