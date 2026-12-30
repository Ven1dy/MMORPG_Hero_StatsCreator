/**
 * Карточка выбранной вещи слева от героя.
 */
import { QUALITY } from '../../data/quality.js';
import { SECONDARY, unitOf } from '../../data/secondary.js';
import { SET_SLOTS } from '../../data/slots.js';
import { STATS } from '../../data/stats.js';
import { durabilityHtml, setProgress } from './progress.js';
import { variantChips } from './variants.js';
import { hero } from '../../state.js';
import { totals } from '../../totals.js';
import { icon } from '../../ui/icon.js';
import { itemImage } from '../../ui/item-image.js';
import { qualityGem } from '../../ui/quality-gem.js';
import { $ } from '../../../core/dom.js';
import { formatNumber } from '../../../core/text.js';

/* Имморталка, особенность спутника */
export const effectHtml = it =>
  `${it.imm ? `<div class="imm">${icon('@fire-gem')}<div><b>${it.imm[0]}</b><p>${it.imm[1]}</p></div></div>` : ''}${it.fx ? `<div class="imm fx">${icon('@sparkles')}<div><b>Особенность</b><p>${it.fx[1]}</p></div></div>` : ''}`;

export const lockedNote = it => {
  const s = it.s,
    lock = (s === 'weapon' || SET_SLOTS.includes(s)) && !it.eg;
  return lock
    ? `<p class="lock">Уникальное оружие, сеты и имморталки включаются на 50 уровне с качества Legendary. <button data-c="end">Включить</button>
      </p>`
    : '';
};

export function renderItemCard() {
  const it = totals.items.find(x => x.s === hero.sel) || totals.items.find(x => x.s === 'weapon'),
    c = QUALITY[it.q][1];
  $('ccard').innerHTML = `<div class="ihead" style="--c:${c}">
      <span class="cs big"><img src="${itemImage(it)}" alt=""></span>
      <div>
        <h3>${it.n}</h3>
        <p>${QUALITY[it.q][0]}. ${it.sn}. Нужен ${it.l} уровень</p>
        ${it.kind ? `<p class="knd">${it.kind}</p>` : ''}
      </div>
    </div>
    <div class="iq" role="group" aria-label="Качество этой вещи">
      ${QUALITY.map((x, i) => `<button data-c="iq:${i}" aria-pressed="${i === it.q}" title="${x[0]}" aria-label="${x[0]}">${qualityGem(i)}</button>`).join('')}
    </div>
    <ul class="ib">
      ${it.base.map(x => `<li><span>${x[1]}</span><b>${formatNumber(x[2])}</b></li>`).join('')}
    </ul>
    <ul class="ia">
      ${Object.entries(it.a)
        .filter(x => x[1])
        .map(
          ([k, v]) =>
            `<li style="--c:${STATS[k].c}">${icon(STATS[k].i)}<b>+${v}</b> ${STATS[k].n.toLowerCase()}</li>`,
        )
        .join('')}
    </ul>
    ${
      it.sec.length
        ? `<ul class="is">
            ${it.sec.map(([id, v, f]) => `<li class="${f ? 'f' : ''}">${SECONDARY[id][0]}<b>+${formatNumber(v)}${unitOf(id)}</b></li>`).join('')}
          </ul>`
        : '<p class="nosec">Доп. характеристик нет: они появляются с Uncommon.</p>'
    }
    ${effectHtml(it)}
    ${setProgress(it)}
    ${durabilityHtml(it)}
    ${lockedNote(it)}
    ${variantChips(it)}`;
}
