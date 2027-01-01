/**
 * Раздел «Источники»: таблица качеств. В строке источника светится луч от худшего качества до лучшего.
 */
import { $ } from '../../../core/dom.js';
import { QUALITY } from '../../data/quality.js';
import { SOURCES } from '../../data/sources.js';
import { isDraft, qualityRange } from '../../rules/power.js';
import { state } from '../../state.js';
import { qualityGem } from '../../ui/quality-gem.js';
import { renderBosses } from './bosses.js';
import { renderSourcePower } from './power.js';

/* Отрезок луча: качества от a до b включительно */
const ray = (a, b, kind) => {
  const colors = QUALITY.slice(a, b + 1).map(x => x.c);
  return `<span class="ray ${kind}" style="grid-column:${a + 1}/${b + 2};--from:${colors[0]};--to:${colors.at(-1)};--ray:${colors.length > 1 ? colors.join() : `${colors[0]},${colors[0]}`}"></span>`;
};

/* Луч источника: черновая часть пунктиром, утвержденная залита, сверху камни */
function beam(id) {
  const [low, high] = qualityRange(id),
    all = QUALITY.map((_, q) => q).filter(q => q >= low && q <= high),
    drafts = all.filter(q => isDraft(id, q)),
    firm = all.filter(q => !isDraft(id, q));
  return [
    drafts.length ? ray(drafts[0], drafts.at(-1), 'draft') : '',
    firm.length ? ray(firm[0], firm.at(-1), 'firm') : '',
    ...all.map(
      q => `<span class="ray-gem${isDraft(id, q) ? ' draft' : ''}" style="grid-column:${q + 1};--c:${QUALITY[q].c}" title="${QUALITY[q].n}${isDraft(id, q) ? ', черновик' : ''}">${qualityGem(q)}</span>`,
    ),
  ].join('');
}

const head = () =>
  `<div class="mhead"><span></span><div class="beam">${QUALITY.map(x => `<span style="--c:${x.c}">${x.n}</span>`).join('')}</div><span id="mxlv"></span></div>`;

const row = s =>
  `<button class="mrow" data-src="${s.id}" aria-pressed="${s.id === state.src}"><span class="mname"><i class="ra ra-${s.i}"></i><span><b>${s.n}</b><span class="small">${s.lv}</span></span></span><span class="beam">${beam(s.id)}</span><b class="mpow" id="mpow-${s.id}"></b></button>`;

const info = s => {
  const [a, b] = qualityRange(s.id);
  return `<div class="${s.id === state.src ? 'on' : ''}">
      <div>
        <h3>${s.n}: ${a === b ? `только ${QUALITY[a].n}` : `от ${QUALITY[a].n} до ${QUALITY[b].n}`}</h3>
        <p>${s.t}</p>
        <p class="small" id="mnote-${s.id}"></p>
      </div>
      <button class="btn main" data-try="1">Попробовать добыть</button>
    </div>`;
};

/* Таблица источников и пояснение под ней */
export function renderSources() {
  $('mx').innerHTML = head() + SOURCES.map(row).join('');
  $('srcinfo').innerHTML = SOURCES.map(info).join('');
  renderSourcePower();
  renderBosses();
}
