/**
 * Первый экран: предмет выбранного качества и лестница камней.
 */
import { $ } from '../../../core/dom.js';
import { QUALITY } from '../../data/quality.js';
import { SOURCES } from '../../data/sources.js';
import { ITEM_KINDS, renderArt } from './art.js';
import { renderBackdrop } from './backdrop.js';
import { qualityRange } from '../../rules/power.js';
import { state } from '../../state.js';
import { qualityGem } from '../../ui/quality-gem.js';

/* Весь первый экран */
export function renderHero() {
  const q = QUALITY[state.q];
  document.documentElement.style.setProperty('--q', q.c);
  renderBackdrop();
  renderArt();
  $('qname').textContent = q.n;
  $('qsub').innerHTML = QUALITY.map(
    (x, i) =>
      `<div class="${i === state.q ? 'on' : ''}">${x.r[0].toUpperCase() + x.r.slice(1)}. ${x.d}</div>`,
  ).join('');
  $('qwhere').innerHTML = QUALITY.map(
    (_, i) => `<div class="where ${i === state.q ? 'on' : ''}">
        ${SOURCES.filter(s => {
          const [a, b] = qualityRange(s.id);
          return i >= a && i <= b;
        })
          .map(s => `<span><i class="ra ra-${s.i}"></i>${s.n}</span>`)
          .join('')}
      </div>`,
  ).join('');
  $('kinds').innerHTML = ITEM_KINDS.map(
    (k, i) =>
      `<button class="btn" data-kind="${i}" aria-pressed="${i === state.kind}"><i class="ra ra-${k[1]}"></i>${k[0]}</button>`,
  ).join('');
  $('ladder').innerHTML = QUALITY.map(
    (x, i) =>
      `<button style="--c:${x.c}" data-q="${i}" aria-pressed="${i === state.q}">${qualityGem(i)}${x.n}</button>`,
  ).join('');
}
