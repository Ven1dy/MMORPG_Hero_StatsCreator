/**
 * Карточка выбранной вещи.
 */
import { $ } from '../../../core/dom.js';
import { QUALITY } from '../../data/quality.js';
import { findItem, wornSlot } from '../../rules/equip.js';
import { resourceText, salvageReturn, sellPrice } from '../../rules/trade.js';
import { state } from '../../state.js';
import { itemFacts } from './item-facts.js';
import { masterWork } from './master-work.js';
import { chosenSlot, slotCard } from './slot-card.js';

/* Под тем же описанием, что и при наведении, стоят кнопки: что с вещью можно сделать */
export const renderItemCard = () => {
  const it = findItem(state.sel),
    C = $('card');
  if (it) {
    const on = wornSlot(it);
    C.style.setProperty('--c', QUALITY[it.q].c);
    C.innerHTML = `<div class="icard">${itemFacts(it)}</div>
      <div class="acts">
        ${on ? '<button class="btn" data-off="1">Снять</button>' : `<button class="btn main" data-wear="1">Надеть</button><button class="btn" data-sell="1"><i class="ra ra-gold-bar"></i>Продать за ${sellPrice(it)}</button>`}<button class="btn" data-toup="1"><i class="ra ra-gem"></i>${it.q < 10 ? 'Возвысить' : 'Сравнить качества'}</button>${on ? '' : `<button class="btn" data-salv="1"><i class="ra ra-recycle"></i>Разобрать: ${resourceText(salvageReturn(it)) || '0'}</button>`}</div>${masterWork(it)}`;
  } else {
    C.style.removeProperty('--c');
    C.innerHTML = chosenSlot()
      ? slotCard(chosenSlot())
      : '<p style="color:var(--mute)">Добудь вещь и нажми на нее в сумке: здесь появятся сила, цена разбора и цена торговца. Пустой слот у героя покажет, что в него надевают.</p>';
  }
};
