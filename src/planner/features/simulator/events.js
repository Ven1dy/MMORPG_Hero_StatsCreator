/**
 * Ползунки добычи, «Надеть лучшее» и «Начать заново».
 */
import { $ } from '../../../core/dom.js';
import { addLog } from '../../log.js';
import { renderAll } from '../../render.js';
import { placeItem, wearItem } from '../../rules/equip.js';
import { itemPower } from '../../rules/power.js';
import { seedItems } from '../../starter-items.js';
import { freshState, replaceState, state } from '../../state.js';

export function bindSimulator() {
  /* на узком экране карточка стоит выше героя: после выбора слота страница подводит к ней */
  $('gear').addEventListener('click', e => {
    if (e.target.closest('.slot')) requestAnimationFrame(() => $('card').scrollIntoView({ block: 'nearest' }));
  });
  $('sopt').addEventListener('input', e => {
    if (e.target.id === 'slv') {
      state.lv = +e.target.value;
      $('slo').textContent = state.lv;
    } else {
      state.cl = +e.target.value;
      $('clo').textContent = state.cl;
    }
  });
  $('sopt').addEventListener('change', () => {
    const id = document.activeElement?.id;
    renderAll();
    if (id) $(id)?.focus({ preventScroll: true });
  });
  /* каждый шаг увеличивает общую силу, поэтому перебор всегда заканчивается */
  $('best').onclick = () => {
    const gain = it => itemPower(it) - placeItem(it).out.reduce((a, k) => a + itemPower(state.worn[k]), 0);
    for (let i = 0; i < 200; i++) {
      const it = [...state.bag].sort((a, b) => gain(b) - gain(a))[0];
      if (!it || gain(it) <= 0 || !wearItem(it)) break;
    }
    addLog('Надето лучшее из сумки');
    renderAll();
  };
  /* «Начать заново» стирает вещи и ресурсы, а профессии и уровень оставляет */
  $('wipe').onclick = () => {
    const { q, kind, prof, br, bx, bs, pk, bk, show, trt, lv, src } = state;
    replaceState({ ...freshState(), q, kind, prof, br, bx, bs, pk, bk, show, trt, lv, src });
    seedItems();
    renderAll();
  };
}
