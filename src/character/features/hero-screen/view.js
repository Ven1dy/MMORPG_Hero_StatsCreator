/**
 * Первый экран: выбор класса и расы, уровень, качество, готовые сборки.
 */
import { CLASSES } from '../../data/classes.js';
import { QUALITY } from '../../data/quality.js';
import { RACES } from '../../data/races.js';
import { SET_SLOTS } from '../../data/slots.js';
import { STATS } from '../../data/stats.js';
import { renderSlots } from './slots.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { accentColor } from '../../ui/hero-look.js';
import { icon } from '../../ui/icon.js';
import { qualityGem } from '../../ui/quality-gem.js';
import { kitHtml } from '../../ui/where.js';
import { $, assetUrl } from '../../../core/dom.js';
import { formatFixed } from '../../../core/text.js';

export function renderClassPicker() {
  const X = CLASSES[hero.cls];
  $('char').style.setProperty('--ac', accentColor());
  $('ccls').innerHTML = Object.entries(CLASSES)
    .map(
      ([k, x]) =>
        `<button class="ccl" data-c="cls:${k}" aria-pressed="${k === hero.cls}" style="--c:${x.c};--im:url(${assetUrl(`img/hero/${x.face}-face.webp`)})"><span><b>${x.n}</b>${icon(STATS[x.main].i)}${STATS[x.main].n}</span></button>`,
    )
    .join('');
  $('crace').innerHTML = RACES.map(
    (r, i) => `<button data-c="race:${i}" aria-pressed="${i === hero.race}">${r[0]}</button>`,
  ).join('');
  $('crb').textContent = `Бонус расы: ${RACES[hero.race][2][hero.cls][0]}`;
  $('cname').textContent = X.n;
  $('cpow').textContent = formatFixed(totals.pow);
  $('cdesc').textContent = X.d;
}

export function renderControls() {
  $('clv').value = hero.lv;
  $('clvo').textContent = hero.lv;
  $('cq').innerHTML = QUALITY.map(
    (x, i) =>
      `<button data-c="q:${i}" aria-pressed="${i === hero.q}" title="${x[0]}" aria-label="${x[0]}">${qualityGem(i)}</button>`,
  ).join('');
  $('cqn').textContent = QUALITY[hero.q][0];
  $('cqn').style.color = QUALITY[hero.q][1];
}

/* Быстрые сборки: квестовая, сет, рейдовая */
export function renderPresets() {
  const b = hero.by[hero.cls],
    ks = SET_SLOTS.map(s => b.k[s]),
    pr = ks.every(k => k === 'n') ? 0 : ks.every(k => k === 'b') ? 2 : 1;
  $('cpre').innerHTML = [
    ['Квестовая', 'без сета и имморталок'],
    ['Сет', 'бонусы за комплект'],
    ['Рейдовая', 'одни вещи с боссов'],
  ]
    .map(
      (x, i) =>
        `<button class="btn${i === pr ? ' main' : ''}" data-c="pre:${i}" aria-pressed="${i === pr}"><span>${x[0]}<small>${x[1]}</small></span></button>`,
    )
    .join('');
}

export function renderHeroScreen() {
  renderClassPicker();
  renderSlots();
  renderControls();
  renderPresets();
  $('ckit').innerHTML = kitHtml(totals.items);
}
