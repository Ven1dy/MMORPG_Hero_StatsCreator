/**
 * Предмет выбранного качества и лестница камней над таблицей источников.
 */
import { $ } from '../../../core/dom.js';
import { QUALITY } from '../../data/quality.js';
import { ITEM_KINDS, renderArt } from './art.js';
import { renderBackdrop } from './backdrop.js';
import { state } from '../../state.js';
import { qualityGem } from '../../ui/quality-gem.js';
import { renderWays } from './ways.js';

/* Предмет, лестница и где качество взять */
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
  $('kinds').innerHTML = ITEM_KINDS.map(
    (k, i) =>
      `<button class="btn" data-kind="${i}" aria-pressed="${i === state.kind}"><i class="ra ra-${k[1]}"></i>${k[0]}</button>`,
  ).join('');
  $('ladder').innerHTML = QUALITY.map(
    (x, i) =>
      `<button style="--c:${x.c}" data-q="${i}" aria-pressed="${i === state.q}">${qualityGem(i)}${x.n}</button>`,
  ).join('');
  renderWays();
}
