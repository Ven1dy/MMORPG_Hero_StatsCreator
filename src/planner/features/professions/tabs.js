/**
 * Три ремесла сверху: что мастер создает, звание и уровень.
 */
import { CRAFTS } from '../../data/professions.js';
import { titleOf } from '../../rules/professions.js';
import { state } from '../../state.js';
import { artIcon } from '../../ui/icon.js';

/* Кнопка мастерской: рисунок вещи становится богаче с каждым званием */
export const craftTabs = () =>
  CRAFTS.map((p, i) => {
    const s = state.prof[i],
      title = titleOf(s.lv);
    return `<button class="pf-tab" data-prof="${i}" style="--c:${p.c}" aria-pressed="${i === state.ps}">
        <span class="pf-tab-art">${artIcon(p.art, title.q)}</span>
        <span class="pf-tab-text"><b>${p.n}</b><em>${title.n}</em><small>${p.d}</small></span>
        <span class="pf-tab-lv">${s.lv}<small>уровень</small></span>
      </button>`;
  }).join('');
