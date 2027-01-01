/**
 * Карточки вещи и пустого слота: при наведении описание, после щелчка к нему добавляются кнопки.
 */
import { findItem, wornSlot } from '../../rules/equip.js';
import { resourceText, salvageReturn, sellPrice } from '../../rules/trade.js';
import { state } from '../../state.js';
import { itemFacts } from './item-facts.js';
import { masterWork } from './master-work.js';
import { slotCard } from './slot-card.js';
import { clickHint } from '../../../items/card.js';
import { SLOT_PLACES } from '../../../core/slot-places.js';

/* Что с вещью можно сделать */
function itemButtons(it) {
  const on = wornSlot(it);
  return `<div class="acts">
      ${on ? '<button class="btn" data-off="1">Снять</button>' : `<button class="btn main" data-wear="1">Надеть</button><button class="btn" data-sell="1"><i class="ra ra-gold-bar"></i>Продать за ${sellPrice(it)}</button>`}<button class="btn" data-toup="1"><i class="ra ra-gem"></i>${it.q < 10 ? 'Возвысить' : 'Сравнить качества'}</button>${on ? '' : `<button class="btn" data-salv="1"><i class="ra ra-recycle"></i>Разобрать: ${resourceText(salvageReturn(it)) || '0'}</button>`}
    </div>${masterWork(it)}`;
}

/* Слоты под героем: карточка над рядом, у остальных вещей сбоку */
const sideOf = k => (SLOT_PLACES.bottom.includes(k) ? 'y' : 'x');

export const lootTip = {
  layer: 'item',
  side: id => sideOf(wornSlot(findItem(+id) ?? {})),
  html(id, pinned) {
    const it = findItem(+id);
    return it ? itemFacts(it, pinned) + (pinned ? itemButtons(it) : clickHint) : '';
  },
};

/* Пустой слот героя. Когда в него надели вещь, карточка показывает уже ее */
export const gapTip = {
  layer: 'item',
  side: sideOf,
  next: k => state.worn[k] && `loot:${state.worn[k].id}`,
  html: slotCard,
};
