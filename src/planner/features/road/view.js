/**
 * Раздел «Путь 1-50»: панорама и сила вещей по источникам.
 */
import { $ } from '../../../core/dom.js';
import { BRANCH_MAX_RANK } from '../../data/branches.js';
import { QUALITY } from '../../data/quality.js';
import { QUEST_LEVELS, SOURCES } from '../../data/sources.js';
import { drawMap } from './map/view.js';
import { openedQualities } from '../../rules/craft.js';
import { basePower, dungeonMaxQuality } from '../../rules/power.js';
import { state } from '../../state.js';

/* Плашки силы: [источник, уровень и качество худшей вещи, то же для лучшей, пояснение] */
export const powerRows = l => {
  const qz = [...QUEST_LEVELS].reverse().find(x => x <= l),
    nx = QUEST_LEVELS.find(x => x > l);
  const dm = dungeonMaxQuality(l),
    co = openedQualities(l, BRANCH_MAX_RANK),
    cm = co.at(-1),
    cn = co[0];
  return [
    ['quest', qz, 0, qz, 0, `вещь ${qz} уровня${nx ? `, следующая на ${nx}` : ', последняя'}`],
    ['mob', Math.max(1, l - 3), 0, l, 2, `вещи ${Math.max(1, l - 3)}-${l} уровня`],
    ['dun', Math.max(1, l - 2), 2, l, dm, `вещи ${Math.max(1, l - 2)}-${l} уровня`],
    [
      'craft',
      l,
      cn,
      l,
      cm,
      l === 50
        ? 'с Ядром и Сердцем'
        : l >= 40
          ? 'ветка ранга 4+ и Ядро'
          : l >= 30
            ? 'ветка от 2 ранга'
            : `если профессия тоже ${l}`,
    ],
    ['hard', 50, 5, 50, 10, 'вещи 50 уровня'],
    ['boss', 50, 6, 50, 10, 'вещи 50 уровня'],
  ];
};

/* Полоса в плашке: место силы на шкале от нуля до лучшей вещи игры */
const track = (a, b, top, q1, q2) => {
  const colors = QUALITY.slice(q1, q2 + 1).map(x => x.c);
  return `<span class="trk"><span style="left:${(a / top) * 100}%;width:${((b - a) / top) * 100}%;background:linear-gradient(90deg,${[...colors, colors.at(-1)].join()})"></span></span>`;
};

export function renderRoad() {
  const l = state.lv,
    top = basePower(50, 10, 'craft');
  $('lv').value = l;
  drawMap();
  $('pow').innerHTML = powerRows(l)
    .map(([id, l1, q1, l2, q2, note]) => {
      const s = SOURCES.find(x => x.id === id),
        off = (id === 'hard' || id === 'boss') && l < 50,
        a = basePower(l1, q1, id),
        b = basePower(l2, q2, id);
      return `<div class="prow${off ? ' off' : ''}" style="--c:${QUALITY[q2].c}">
          <i class="ra ra-${s.i}"></i>
          <span class="pname"><b>${s.n}</b><span class="small">${off ? 'откроется на 50' : note}</span></span>
          <b class="pnum">${off ? '' : a === b ? a : `${a}-${b}`}</b>
          ${off ? '<span class="trk"></span>' : track(a, b, top, q1, q2)}
        </div>`;
    })
    .join('');
}
