/**
 * Раздел «Персонаж и слоты»: 57 слотов вокруг героя.
 */
import { $ } from '../../../core/dom.js';
import { ITEMS } from '../../data/items.js';
import { QUALITY } from '../../data/quality.js';
import { SPECIAL_FAMILIES, ghostIcon, slotFamily, slotName } from '../../data/slots.js';
import { MATERIALS, TOOLS } from '../../data/tools-and-materials.js';
import { slotInfo, toolInfo } from './slot-info.js';
import { state } from '../../state.js';
import { heroFigure } from '../../ui/hero-figure/view.js';
import { itemIcon } from '../../ui/icon.js';

/* Кнопка одного слота */
export const slotCell = k => {
  const w = state.worn[k],
    n = slotName(k);
  return `<button class="gs" data-gs="${k}" aria-pressed="${k === state.gs}" aria-label="${n}: ${w ? w.n : 'пусто'}">${w ? `<span class="slot it${w.q > 5 ? ' hi' : ''}" style="--c:${QUALITY[w.q].c}">${/\d$/.test(k) && SPECIAL_FAMILIES.includes(slotFamily(k)) ? `<img class="pi" src="img/planner/s-${ghostIcon(k)}.webp" alt="">` : itemIcon(ITEMS[w.t])}<small>${w.l}</small></span>` : `<span class="slot gh"><img class="pi" src="img/planner/s-${ghostIcon(k)}.webp" alt=""></span>`}${SPECIAL_FAMILIES.includes(slotFamily(k)) ? '' : n}</button>`;
};

export const slotCells = a => a.map(slotCell).join('');

/* Герой и слоты вокруг него, украшения, спутники */
export function renderBodySlots() {
  $('pd').innerHTML =
    `<div class="col">${slotCells(['shoulders', 'bracers', 'hands', 'legs', 'weapon'])}</div>
      <div class="mid">
        <div class="top">${slotCells(['wings', 'head', 'chest'])}</div>
        <div class="fig" role="img" aria-label="Герой в надетой экипировке">${heroFigure()}</div>
      </div>
      <div class="col">${slotCells(['cloak', 'back', 'belt', 'feet', 'off'])}</div>`;
  $('jw').innerHTML = slotCells(['neck', 'ear1', 'ear2', 'ring1', 'ring2']);
  $('cp').innerHTML = slotCells(['spirit', 'pet', 'mount']);
}

export function renderSpecialSlots() {
  $('fams').innerHTML = [
    ['tal', 'Талисманы'],
    ['art', 'Артефакты'],
    ['rel', 'Реликвии'],
    ['eye', 'Глаза'],
    ['charm', 'Обереги'],
  ]
    .map(([f, n]) => `<div><b>${n}</b><div>${slotCells([1, 2, 3, 4, 5].map(i => f + i))}</div></div>`)
    .join('');
}

export function renderToolSlots() {
  $('tools').innerHTML = TOOLS.map(
    ([p, n], i) =>
      `<button class="gs" data-gs="tool${i}" aria-pressed="${state.gs === 'tool' + i}"><span class="slot gh"><img class="pi" src="img/planner/s-${p}.webp" alt=""></span>${n}</button>`,
  ).join('');
}

export function renderMaterials() {
  $('mats').innerHTML = MATERIALS.map(([n, l, c]) => `<span style="--c:${c}">${n}<b>${l}</b></span>`).join(
    '',
  );
}

/* Весь раздел «Персонаж и слоты» */
export function renderGear() {
  renderBodySlots();
  renderSpecialSlots();
  renderToolSlots();
  renderMaterials();
  $('gd1').innerHTML = state.gs.startsWith('tool') ? toolInfo(state.gs) : slotInfo(state.gs);
}
