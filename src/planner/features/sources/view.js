/**
 * Таблица качеств: в строке источника луч от худшего качества до лучшего. Ярко горит то, что доступно на уровне героя.
 */
import { $ } from '../../../core/dom.js';
import { QUALITY } from '../../data/quality.js';
import { SOURCES } from '../../data/sources.js';
import { isOpen, openSpan } from '../../rules/open-levels.js';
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

/* Отрезок вокруг качеств list или ничего */
const rayOver = (list, kind) => (list.length ? ray(list[0], list.at(-1), kind) : '');

/* Подпись камня: с какого уровня он доступен */
function gemTitle(id, q) {
  const [from, to] = openSpan(id, q);
  return [QUALITY[q].n, from > 1 ? `с ${from} уровня` : '', to < 50 ? `до ${to} уровня` : '', isDraft(id, q) ? 'черновик' : ''].filter(Boolean).join(', ');
}

const gem = (id, q) =>
  `<span class="ray-gem${isDraft(id, q) ? ' draft' : ''}${isOpen(id, q, state.lv) ? '' : ' off'}" style="grid-column:${q + 1};--c:${QUALITY[q].c}" title="${gemTitle(id, q)}">${qualityGem(q)}</span>`;

/* Луч источника: черновая часть пунктиром, утвержденная залита, открытая на этом уровне ярче, сверху камни */
function beam(id) {
  const [low, high] = qualityRange(id),
    all = QUALITY.map((_, q) => q).filter(q => q >= low && q <= high),
    drafts = all.filter(q => isDraft(id, q)),
    firm = all.filter(q => !isDraft(id, q));
  return [
    rayOver(drafts, 'draft'),
    rayOver(firm, 'firm off'),
    rayOver(firm.filter(q => isOpen(id, q, state.lv)), 'firm'),
    ...all.map(q => gem(id, q)),
  ].join('');
}

/* Худший и лучший камень строкой: вместо луча, когда открыты боссы */
function span(id) {
  const [a, b] = qualityRange(id);
  return `<span class="mspan">${qualityGem(a)}${a === b ? '' : `до ${qualityGem(b)}`}</span>`;
}

const row = s =>
  `<button class="mrow" data-src="${s.id}" aria-pressed="${s.id === state.src}"><span class="mname"><i class="ra ra-${s.i}"></i><span><b>${s.n}</b><span class="small">${s.lv}</span>${span(s.id)}</span></span><span class="beam">${beam(s.id)}</span><b class="mpow" id="mpow-${s.id}"></b></button>`;

/* Рамка вокруг столбца выбранного качества */
const column = () =>
  `<span class="mcol" aria-hidden="true"><span></span><span class="beam"><span style="grid-column:${state.q + 1}"></span></span><span></span></span>`;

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

/* Сюда возвращает кнопка «К таблице качеств». В сохранение не попадает */
let last = 'dun';

/* Ползунок уровня вызывает отрисовку много раз подряд, поэтому одинаковая разметка не меняется */
const drawn = {};
function put(id, html) {
  if (drawn[id] === html) return;
  drawn[id] = html;
  $(id).innerHTML = html;
}

/* Таблица источников и пояснение под ней. Выбраны мировые боссы - вместо столбцов их сцена */
export function renderSources() {
  const boss = state.src === 'boss';
  if (!boss) last = state.src;
  $('board').classList.toggle('boss', boss);
  $('srcback').dataset.src = last;
  put('mx', SOURCES.map(row).join('') + column());
  put('srcinfo', SOURCES.map(info).join(''));
  renderSourcePower();
  renderBosses();
}
