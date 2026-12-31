/**
 * Раздел «Источники»: таблица качеств.
 */
import { $ } from '../../../core/dom.js';
import { QUALITY } from '../../data/quality.js';
import { SOURCES } from '../../data/sources.js';
import { isDraft, qualityRange } from '../../rules/power.js';
import { state } from '../../state.js';
import { qualityGem } from '../../ui/quality-gem.js';
import { renderBosses } from './bosses.js';

/* Таблица источников и пояснение под ней */
export function renderSources() {
  $('mx').innerHTML =
    `<div class="mhead">
        <span></span>
        <div class="cells">
          ${QUALITY.map(x => `<span>${x.n}</span>`).join('')}
        </div>
      </div>` +
    SOURCES.map(s => {
      const [a, b] = qualityRange(s.id);
      return `<button class="mrow plate" data-src="${s.id}" aria-pressed="${s.id === state.src}"><span class="mname"><i class="ra ra-${s.i}"></i><span><b>${s.n}</b><span class="small">${s.lv}</span></span></span><span class="cells">${QUALITY.map((x, q) => (q >= a && q <= b ? `<span class="cell ${isDraft(s.id, q) ? 'draft' : 'on'}" style="--c:${x.c}" title="${x.n}${isDraft(s.id, q) ? ', черновик' : ''}">${qualityGem(q)}</span>` : '<span class="cell"></span>')).join('')}</span></button>`;
    }).join('');
  $('srcinfo').innerHTML = SOURCES.map(s => {
    const [a, b] = qualityRange(s.id);
    return `<div class="${s.id === state.src ? 'on' : ''}">
        <i class="ra ra-${s.i}"></i>
        <div>
          <h3>${s.n}: ${a === b ? `только ${QUALITY[a].n}` : `от ${QUALITY[a].n} до ${QUALITY[b].n}`}</h3>
          <p style="margin-top:6px">${s.t}</p>
        </div>
        <button class="btn main" data-try="1">Попробовать в симуляторе</button>
      </div>`;
  }).join('');
  renderBosses();
}
