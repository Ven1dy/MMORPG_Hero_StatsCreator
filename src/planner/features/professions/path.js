/**
 * Путь ремесла: пять званий и редкости, которые открывает уровень. Щелчок показывает мастерскую этого звания.
 */
import { UNLOCK_LEVEL } from '../../data/craft-costs.js';
import { TITLES } from '../../data/professions.js';
import { QUALITY } from '../../data/quality.js';
import { state } from '../../state.js';
import { qualityGem } from '../../ui/quality-gem.js';
import { titleStep } from './workshop-look.js';

/* Редкости от Uncommon, которые открываются на звании i, считая уровни до следующего */
export const titleQualities = i =>
  UNLOCK_LEVEL.flatMap((lv, q) => (q > 1 && lv >= TITLES[i].lv && lv < (TITLES[i + 1]?.lv ?? 51) ? [q] : []));

/* shown - звание, комната которого сейчас на экране */
export const craftPath = shown => {
  const { lv } = state.prof[state.ps],
    own = titleStep(lv);
  return TITLES.map(
    (t, i) => `<button class="pf-path-step${i <= own ? ' on' : ''}" data-room="${i}" aria-pressed="${i === shown}">
        <b>${t.n}</b><small>${i === own ? `сейчас ${lv} ур.` : `${t.lv} ур.`}</small>
        <span>${titleQualities(i)
          .map(q => `<i class="${lv >= UNLOCK_LEVEL[q] ? 'on' : ''}" title="${QUALITY[q].n}: с ${UNLOCK_LEVEL[q]} уровня">${qualityGem(q)}</i>`)
          .join('')}</span>
      </button>`,
  ).join('');
};
