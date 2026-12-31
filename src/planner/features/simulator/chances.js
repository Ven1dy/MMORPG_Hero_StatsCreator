/**
 * Цена крафта или шансы дропа.
 */
import { $ } from '../../../core/dom.js';
import { ITEMS } from '../../data/items.js';
import { QUALITY } from '../../data/quality.js';
import { RESOURCES } from '../../data/resources.js';
import { branchBonus, branchOf, branchRank } from '../../rules/branches.js';
import { craftCost, pickQuality } from '../../rules/craft.js';
import { dropOdds } from '../../rules/drop.js';
import { craftLimit } from '../../rules/professions.js';
import { state } from '../../state.js';

/* Цена крафта и сколько ресурсов есть */
export const renderCraftPrice = () => {
  const T = ITEMS[state.ci],
    p = state.prof[T.k],
    rk = branchRank(state.ci, state.cw),
    q = pickQuality(p.lv, rk),
    { res } = branchBonus(T.k, branchOf(T, state.cw)),
    c = craftCost(T.k, Math.min(state.cl, craftLimit(p)), q, res);
  $('chance').className = 'odds chance need';
  $('chance').innerHTML =
    `<b>Цена ${QUALITY[q].n}: есть и нужно${res < 1 ? '. Ветка: ресурсы -5%' : ''}</b>` +
    RESOURCES.filter(([k]) => c[k])
      .map(
        ([
          k,
          n,
        ]) => `<div class="${state.res[k] < c[k] ? 'no' : ''}" style="--c:${state.res[k] < c[k] ? '#e0604f' : '#72cf5f'}">
            <span>${n}</span><u><span style="width:${Math.min(100, (state.res[k] / c[k]) * 100)}%"></span></u><span>${state.res[k]} / ${c[k]}</span>
          </div>`,
      )
      .join('');
};

/* Шансы качеств и сколько уже выпало */
export const renderDropChances = () => {
  const w = dropOdds(state.src, state.lv),
    st = state.stat[state.src] || [];
  $('chance').className = 'odds chance';
  $('chance').innerHTML =
    '<b>Шансы качества и сколько выпало</b>' +
    w
      .map((v, q) =>
        v >= 0.05
          ? `<div style="--c:${QUALITY[q].c}">
              <span class="qt">${QUALITY[q].n}</span><u><span style="width:${v}%"></span></u><span>${v.toFixed(1).replace('.', ',')}% / ${st[q] || 0}</span>
            </div>`
          : '',
      )
      .join('');
};
