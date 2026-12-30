/**
 * Выбор типа брони: латы, кожа или ткань и что каждый дает этой вещи.
 */
import { ARMOR_TYPES, nativeArmor } from '../../data/armor-types.js';
import { SECONDARY, unitOf } from '../../data/secondary.js';
import { buildItem } from '../../rules/item.js';
import { hero } from '../../state.js';
import { icon } from '../../ui/icon.js';
import { formatFixed, formatNumber } from '../../../core/text.js';

function typeButton(it, type) {
  const { n, i, c, d, bonus } = ARMOR_TYPES[type],
    by = hero.by[it.c],
    item = buildItem(it.c, it.s, it.l, it.q, { ...by, ar: { ...by.ar, [it.s]: type } }),
    base = id => formatFixed(item.base.find(x => x[0] === id)[2]);
  return `<button class="iparm" style="--k:${c}" data-c="armor:${it.s}:${type}" data-say="${n}" aria-pressed="${it.ar === type}">
      ${icon(i)}<span><b>${n}</b>${type === nativeArmor(it.c) ? ' <u>стандартный</u>' : ''}<small>${d}</small>
      <small class="ipnum">Физ. защита ${base('pd')}, маг. защита ${base('md')}, ${SECONDARY[bonus[0]][0].toLowerCase()} +${formatNumber(bonus[1])}${unitOf(bonus[0])}</small></span>
    </button>`;
}

export const armorHtml = it =>
  it.ar
    ? `<h3>Тип брони</h3>
      <div class="iparms" role="group" aria-label="Тип брони">
        ${Object.keys(ARMOR_TYPES)
          .map(type => typeButton(it, type))
          .join('')}
      </div>`
    : '';
