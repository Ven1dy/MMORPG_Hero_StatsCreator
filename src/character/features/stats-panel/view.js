/**
 * Панель характеристик справа от героя.
 */
import { CLASSES } from '../../data/classes.js';
import { REGEN_TICK } from '../../data/game.js';
import { SECONDARY, unitOf } from '../../data/secondary.js';
import { STATS } from '../../data/stats.js';
import { statInfo } from './info.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { icon } from '../../ui/icon.js';
import { view } from '../../view-state.js';
import { $ } from '../../../core/dom.js';
import { formatFixed, formatNumber } from '../../../core/text.js';

export const STAT_ROWS = [
  ['Атака', ['ATK', 'as', 'cs', 'acc', 'cr', 'cd', 'pen', 'mpen', 'pve', 'back', 'el', 'cdr']],
  ['Защита', ['PD', 'MD', 'eva', 'par', 'blk', 'res', 'tgh']],
  ['Прочее', ['ms', 'mnt', 'luck', 'xp']],
  ['Сопротивления', ['rfi', 'ric', 'rli', 'rna', 'rlt', 'rdk']],
  [
    'Только с бижутерии',
    ['gd', 'dbl', 'exe', 'ls', 'mst', 'hpk', 'mpk', 'cost', 'ign', 'thr', 'heal', 'rgn', 'stn'],
  ],
];

export function statRow(id) {
  const v = id === 'ATK' ? totals.atk : id === 'PD' ? totals.pd : id === 'MD' ? totals.md : totals.v[id],
    n =
      id === 'ATK'
        ? CLASSES[hero.cls].atk
        : id === 'PD'
          ? 'Физ. защита'
          : id === 'MD'
            ? 'Маг. защита'
            : SECONDARY[id][0],
    i =
      id === 'ATK'
        ? CLASSES[hero.cls].i
        : id === 'PD'
          ? '@checked-shield'
          : id === 'MD'
            ? '@magic-shield'
            : SECONDARY[id][2];
  const off =
    ((id === 'par' || id === 'blk') && hero.cls !== 'w') ||
    ((id === 'cs' || id === 'mpen') && hero.cls !== 'm') ||
    ((id === 'as' || id === 'pen' || id === 'back') && hero.cls === 'm') ||
    (id === 'el' && hero.cls !== 'm');
  return `<button class="sr${off ? ' off' : ''}" data-c="st:${id}" aria-pressed="${view.selectedStat === id}">${icon(i)}<span>${n}</span><b>${off ? '-' : id === 'ATK' ? formatFixed(v) : id === 'PD' || id === 'MD' ? `${formatFixed(v)}<i>${formatNumber(id === 'PD' ? totals.pdr : totals.mdr)}%</i>` : formatNumber(v) + unitOf(id)}</b></button>`;
}

export function renderStatsPanel() {
  const X = CLASSES[hero.cls],
    bar = (id, v, r, c) =>
      `<button class="vb" style="--c:${c}" data-c="st:${id}" aria-pressed="${view.selectedStat === id}"><span>${id === 'HP' ? 'Здоровье' : 'Мана'}</span><b>${formatFixed(v)}</b><i>+${formatFixed((v * r) / 100)} каждые ${REGEN_TICK} с, ${id === 'HP' ? 'полное' : 'полная'} за ${Math.round(((100 / r) * REGEN_TICK) / 60)} мин</i></button>`;
  const [t, d, src, u] = statInfo(view.selectedStat || X.main);
  $('cstat').innerHTML = `<div class="five">
      ${['str', 'agi', 'int', 'vit', 'spi'].map(k => `<button class="ms${k in X.s ? '' : ' off'}" style="--c:${STATS[k].c}" data-c="st:${k}" aria-pressed="${(view.selectedStat || X.main) === k}">${icon(STATS[k].i)}<b>${k in X.s ? formatFixed(totals.t[k]) : 0}</b><span>${STATS[k].n}</span></button>`).join('')}
    </div>
    <div class="vbs">${bar('HP', totals.hp, totals.hpr, '#d9303f')}${bar('MP', totals.mp, totals.mpr, '#2f7fe0')}</div>
    <div class="why" aria-live="polite">
      <b>${t}</b>
      <p>${d}</p>
      ${
        src.length
          ? `<p class="src">
              ${src
                .slice()
                .sort((a, b) => b[1] - a[1])
                .slice(0, 7)
                .map(([n, v]) => `<span>${n} <b>+${formatNumber(v)}${u}</b></span>`)
                .join('')}${src.length > 7 ? `<span>и еще ${src.length - 7}</span>` : ''}
            </p>`
          : ''
      }
    </div>
    <div class="grps">
      <div>
        <h4>Атака</h4>${STAT_ROWS[0][1].map(statRow).join('')}</div>
      <div>
        <h4>Защита</h4>${STAT_ROWS[1][1].map(statRow).join('')}<h4>Полезные</h4>${STAT_ROWS[2][1].map(statRow).join('')}</div>
      <div class="wide">
        <h4>Сопротивления</h4>
        <div>${STAT_ROWS[3][1].map(statRow).join('')}</div>
      </div>
      <div class="wide jew">
        <h4>Только с бижутерии</h4>
        <div>${STAT_ROWS[4][1].map(statRow).join('')}</div>
      </div>
    </div>`;
}
