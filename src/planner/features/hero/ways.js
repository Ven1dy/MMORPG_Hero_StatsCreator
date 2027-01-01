/**
 * Где взять выбранное качество: источники с шансом и силой на уровне героя или с уровнем, на котором они откроются.
 */
import { $ } from '../../../core/dom.js';
import { SOURCES } from '../../data/sources.js';
import { waysTo } from '../../rules/open-levels.js';
import { state } from '../../state.js';

const percent = x => String(x >= 99.95 ? 100 : +x.toFixed(x < 1 ? 2 : 1)).replace('.', ',');

const chanceText = x => (x.chance === null ? 'редкость выбираешь сам' : x.chance > 99 ? 'гарантировано' : `шанс ${percent(x.chance)}%`);

const row = x => {
  const s = SOURCES.find(y => y.id === x.id),
    value = x.open ? `сила <b>${x.power}</b>` : x.from > state.lv ? `с <b>${x.from}</b> ур.` : `до <b>${x.to}</b> ур.`;
  return `<button class="way${x.open ? '' : ' off'}" data-src="${x.id}"><i class="ra ra-${s.i}"></i><span>${s.n}</span><small>${chanceText(x)}</small><span class="way-to">${value}</span></button>`;
};

export function renderWays() {
  const all = waysTo(state.q, state.lv),
    next = all[0].open ? null : all.find(x => x.from > state.lv);
  $('ways').innerHTML = `<div class="ways-top"><h3>${next ? `На ${state.lv} уровне пока нигде` : `Где взять на ${state.lv} уровне`}</h3>
      ${next ? `<button class="btn" data-golv="${next.from}">На ${next.from} уровень</button>` : ''}</div>
    ${all.map(row).join('')}`;
}
