/**
 * Три мастерские сверху и полоса пути 1-50: звания и редкости по уровням.
 */
import { UNLOCK_LEVEL } from '../../data/craft-costs.js';
import { CRAFTS, TITLES } from '../../data/professions.js';
import { QUALITY } from '../../data/quality.js';
import { titleOf } from '../../rules/professions.js';
import { state } from '../../state.js';
import { artIcon } from '../../ui/icon.js';
import { qualityGem } from '../../ui/quality-gem.js';

/* Кнопка мастерской: рисунок вещи становится богаче с каждым званием */
export const craftTabs = () =>
  CRAFTS.map((p, i) => {
    const s = state.prof[i],
      title = titleOf(s.lv);
    return `<button class="pf-tab" data-prof="${i}" style="--c:${p.c}" aria-pressed="${i === state.ps}">
        <span class="pf-tab-art">${artIcon(p.art, title.q)}</span>
        <span class="pf-tab-text"><small>${p.shop}</small><b>${p.n}</b><em>${title.n}</em></span>
        <span class="pf-tab-lv">${s.lv}<small>уровень</small></span>
      </button>`;
  }).join('');

/* Уровни, на которых открываются редкости: уровень -> качества */
const gemLevels = () => {
  const levels = new Map();
  UNLOCK_LEVEL.forEach((lv, q) => {
    if (q > 1 && lv <= 50) levels.set(lv, [...(levels.get(lv) ?? []), q]);
  });
  return [...levels];
};

/* Полоса пути выбранного ремесла */
export const masterTrack = () => {
  const p = CRAFTS[state.ps],
    s = state.prof[state.ps],
    now = titleOf(s.lv);
  return `<div class="pf-titles">
      ${TITLES.map((t, i) => `<span class="${s.lv >= t.lv ? 'on' : ''}${t === now ? ' now' : ''}" style="left:${t.lv * 2}%" ${i ? '' : 'data-first'}>${t.n}</span>`).join('')}
    </div>
    <div class="xp" style="--c:${p.c}" role="img" aria-label="${p.n}: уровень ${s.lv} из 50">
      <span style="width:${s.lv * 2}%"></span>
    </div>
    <div class="pf-gems">
      ${gemLevels()
        .map(
          ([lv, list]) =>
            `<span class="${s.lv >= lv ? 'on' : ''}" style="left:${lv * 2}%" title="${list.map(q => QUALITY[q].n).join(', ')}: с ${lv} уровня"><i>${list.map(qualityGem).join('')}</i><small>${lv}</small></span>`,
        )
        .join('')}
    </div>`;
};
