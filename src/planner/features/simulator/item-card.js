/**
 * Карточка выбранной вещи.
 */
import { $ } from '../../../core/dom.js';
import { BRANCHES } from '../../data/branches.js';
import { ITEMS } from '../../data/items.js';
import { MAIN_STAT, PROPS } from '../../data/props.js';
import { QUALITY } from '../../data/quality.js';
import { SOURCES } from '../../data/sources.js';
import { findItem, placeItem, wornSlot } from '../../rules/equip.js';
import { itemPower } from '../../rules/power.js';
import { resourceText, salvageReturn, sellPrice } from '../../rules/trade.js';
import { state } from '../../state.js';
import { itemIcon } from '../../ui/icon.js';
import { lookButton } from '../../../item3d/button.js';
import { plannerModel } from '../../../item3d/match.js';
import { PROP_FROM, masterWork } from './master-work.js';
import { chosenSlot, slotCard } from './slot-card.js';

/* Карточка выбранной вещи: сила, свойства, что с ней можно сделать */
export const renderItemCard = () => {
  const it = findItem(state.sel),
    C = $('card');
  if (it) {
    const T = ITEMS[it.t],
      on = wornSlot(it),
      w = on ? 0 : placeItem(it).out.length,
      p = itemPower(it),
      d = p - (on ? 0 : placeItem(it).out.reduce((a, k) => a + itemPower(state.worn[k]), 0));
    C.style.setProperty('--c', QUALITY[it.q].c);
    C.innerHTML = `<div class="ttl">
        <span>${itemIcon(T, it.q)}</span>
        <div>
          <h4>${it.n}</h4>
          <p>${QUALITY[it.q].n}, ${it.l} уровень, ${it.w !== undefined ? BRANCHES[1][it.w].toLowerCase() + ', ' : ''}${SOURCES.find(x => x.id === it.src).n.toLowerCase()}</p>
        </div>
        <p class="card-power">${MAIN_STAT[T.k]} <b>${p}</b><small class="${on || !d ? '' : d > 0 ? 'up' : 'down'}">${on ? 'надето' : !w ? 'слот пустой' : d ? `${d > 0 ? 'лучше' : 'хуже'} надетого на ${Math.abs(d)}` : 'не сильнее надетого'}</small></p>
      </div>
      ${it.p?.length ? `<ul class="props">${it.p.map(([i, v, from]) => `<li${from ? ` data-from="${from}" title="${PROP_FROM[from]}"` : ''}>+${v}% ${PROPS[T.k][i]}</li>`).join('')}</ul>` : '<p class="small">Без дополнительных свойств</p>'}
      <div class="acts">
        ${on ? '<button class="btn" data-off="1">Снять</button>' : `<button class="btn main" data-wear="1">Надеть</button><button class="btn" data-sell="1"><i class="ra ra-gold-bar"></i>Продать за ${sellPrice(it)}</button>`}${it.q < 10 ? '<button class="btn" data-toup="1"><i class="ra ra-gem"></i>Возвысить</button>' : ''}${lookButton(plannerModel(it, T), 'btn')}${on ? '' : `<button class="btn" data-salv="1"><i class="ra ra-recycle"></i>Разобрать: ${resourceText(salvageReturn(it)) || '0'}</button>`}</div>${masterWork(it)}`;
  } else {
    C.style.removeProperty('--c');
    C.innerHTML = chosenSlot()
      ? slotCard(chosenSlot())
      : '<p style="color:var(--mute)">Добудь вещь и нажми на нее в сумке: здесь появятся сила, цена разбора и цена торговца. Пустой слот у героя покажет, что в него надевают.</p>';
  }
};
