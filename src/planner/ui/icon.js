/**
 * Иконка вида вещи: рисунок, шрифт или свой svg.
 */

/* Рисунок 64x64 внутри svg */
export const svgIcon = p => `<svg viewBox="0 0 64 64" aria-hidden="true">${p}</svg>`;

export const itemIcon = it =>
  it.p
    ? `<img class="pi" src="img/planner/s-${it.p}.webp" alt="">`
    : it.i
      ? `<i class="ra ra-${it.i} ic"></i>`
      : `<span class="ic">${svgIcon(it.v)}</span>`;
