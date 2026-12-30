/**
 * Раздел «Путь 1-50»: карта, ползунок и сила вещей по источникам.
 */
import { $ } from '../../../core/dom.js';
import { BRANCH_MAX_RANK } from '../../data/branches.js';
import { QUALITY } from '../../data/quality.js';
import { QUEST_LEVELS, SOURCES } from '../../data/sources.js';
import { drawMap } from './map/view.js';
import { openedQualities } from '../../rules/craft.js';
import { basePower, dungeonMaxQuality } from '../../rules/power.js';
import { state } from '../../state.js';

/* Строки таблицы силы: [источник, уровень и качество худшей вещи, то же для лучшей, пояснение] */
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
        ? 'полная ветка, Ядро и Сердце'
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

export function renderRoad() {
  const l = state.lv,
    mx = basePower(50, 10, 'craft');
  $('lv').value = l;
  $('lvo').textContent = l;
  drawMap();
  $('pow').innerHTML = powerRows(l)
    .map(([id, l1, q1, l2, q2, t]) => {
      const s = SOURCES.find(x => x.id === id),
        off = (id === 'hard' || id === 'boss') && l < 50,
        a = basePower(l1, q1, id),
        b = basePower(l2, q2, id);
      return `<div class="prow${off ? ' off' : ''}">
          <b><i class="ra ra-${s.i}"></i>${s.n}</b>
          <div class="trk">
            ${
              off
                ? ''
                : `<span style="left:${(a / mx) * 100}%;width:${Math.max(0, ((b - a) / mx) * 100)}%;background:linear-gradient(90deg,${
                    q1 === q2
                      ? QUALITY[q1].c + ',' + QUALITY[q1].c
                      : QUALITY.slice(q1, q2 + 1)
                          .map(x => x.c)
                          .join()
                  })"></span>`
            }
          </div>
          <span>${off ? 'откроется на 50' : `<b style="display:inline">${a === b ? a : a + '-' + b}</b>, ${t}`}</span>
        </div>`;
    })
    .join('');
}
