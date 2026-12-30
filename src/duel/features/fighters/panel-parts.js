/**
 * Части панели бойца: класс, раса, вещи, оружие, характеристики.
 */
import { CLASSES, CLASS_IDS } from '../../../character/data/classes.js';
import { QUALITY } from '../../../character/data/quality.js';
import { RACES } from '../../../character/data/races.js';
import { SETS } from '../../../character/data/sets.js';
import { WEAPONS } from '../../../character/data/weapons.js';
import { qualityGem } from '../../../character/ui/quality-gem.js';
import { assetUrl } from '../../../core/dom.js';
import { formatFixed, formatNumber } from '../../../core/text.js';
import { CROWD_WEAPONS } from '../../data/companions.js';
import { buildFighter, isFighterEndgame, levelQuality } from '../../rules/fighter.js';
import { duel } from '../../state.js';

export const classButtons = (i, f) => `<div class="ccls">
    ${CLASS_IDS.map(c => `<button class="ccl" data-d="${i}:c:${c}" aria-pressed="${c === f.c}" style="--c:${CLASSES[c].c};--im:url(${assetUrl(`img/character/${CLASSES[c].face}.webp`)})"><span><b>${CLASSES[c].n}</b></span></button>`).join('')}
  </div>`;

export const raceButtons = (i, f) => `<div class="race">
    <div role="group" aria-label="Раса">
      ${RACES.map((r, j) => `<button data-d="${i}:race:${j}" aria-pressed="${j === f.race}">${r[0]}</button>`).join('')}
    </div>
  </div>
  <p class="rb">${RACES[f.race][2][f.c][0]}</p>`;

/* Квестовые вещи, один из сетов или вещи с боссов */
export const gearButtons = (i, f) => `<div class="kch">
    <span>Вещи</span>
    <div>
      ${[['n', 'Квестовые'], ...SETS[f.c].map((x, j) => [String(j), x[0], x[3]]), ['b', 'С боссов', '#ff5560']].map(([v, t, c]) => `<button data-d="${i}:kd:${v}" aria-pressed="${f.kd === v}" ${c ? `style="--k:${c}"` : ''}>${t}</button>`).join('')}
    </div>
  </div>`;

export const weaponButtons = (i, f) => `<div class="kch">
    <span>Оружие</span>
    <div>
      ${WEAPONS[f.c].map((x, j) => `<button data-d="${i}:wp:${j}" aria-pressed="${f.wp === j}" style="--k:${x[1]}">${x[0]}</button>`).join('')}<button data-d="${i}:wp:-1" aria-pressed="${f.wp < 0}">Обычное</button>
    </div>
  </div>`;

/* Что делает фишка оружия или почему она пока не работает */
export const fighterNote = (i, f) => {
  const e = isFighterEndgame(f),
    w = WEAPONS[f.c][f.wp];
  return `${
    !e && (f.kd !== 'n' || f.wp >= 0)
      ? `<p class="dnote">Сеты, имморталки и фишки оружия включаются на 50 уровне с Legendary. <button data-d="${i}:end:1">Включить</button>
        </p>`
      : f.wp >= 0
        ? `<p class="dnote">
            <b>${w[2]}.</b> ${CROWD_WEAPONS[f.c].includes(f.wp) ? 'Эта фишка против толпы, один на один не помогает.' : w[3]}</p>`
        : ''
  }`;
};

/* Свои уровень и качество, когда галочка «Одинаковые» снята */
export const ownLevel = (i, f) => {
  const [L0, Q0] = levelQuality(f);
  return `${
    duel.same
      ? ''
      : `<div class="ctl own">
          <label for="dlv${i}">Уровень <b>${L0}</b></label><input type="range" id="dlv${i}" data-lv="${i}" min="1" max="50" value="${L0}">
          <div class="ql">
            <span>Шмот: <b style="color:${QUALITY[Q0][1]}">${QUALITY[Q0][0]}</b></span>
            <div class="iq" role="group" aria-label="Качество шмота">
              ${QUALITY.map((x, j) => `<button data-d="${i}:fq:${j}" aria-pressed="${j === Q0}" title="${x[0]}" aria-label="${x[0]}">${qualityGem(j)}</button>`).join('')}
            </div>
          </div>
        </div>`
  }`;
};

export const statList = f => {
  const B = buildFighter(f),
    v = B.v;
  return `<ul class="dst">
      ${[
        ['Здоровье', formatFixed(B.hpM)],
        ['Мана', formatFixed(B.mpM)],
        ['Урон', formatFixed(Math.round(B.atk))],
        ['Скорость', formatNumber(f.c === 'm' ? v.cs : v.as) + '%'],
        ['Физ. защита', formatFixed(B.pd)],
        ['Маг. защита', formatFixed(B.md)],
        ['Шанс крита', formatNumber(v.cr) + '%'],
        ['Сила крита', formatNumber(v.cd) + '%'],
        ['Уклонение', formatNumber(v.eva) + '%'],
        ['Меткость', formatNumber(v.acc) + '%'],
      ]
        .map(([a, b]) => `<li>${a}<b>${b}</b></li>`)
        .join('')}
    </ul>`;
};
