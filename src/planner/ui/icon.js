/**
 * Иконка вида вещи.
 */
/* Рисунок 64x64 внутри svg */
export const svgIcon = p => `<svg viewBox="0 0 64 64" aria-hidden="true">${p}</svg>`;

/* Рисунок вещи нужного качества. Все рисунки ниже первого экрана, поэтому загружаются при прокрутке к ним */
export const artIcon = (name, q = 1, alt = '') => `<img class="pi" src="img/gear/icon/${name}-${q}.webp" alt="${alt}" loading="lazy">`;

/* it - вид вещи, q - качество. В списках видов качества нет: там показана вещь Common */
export const itemIcon = (it, q = 1) =>
  it.art ? artIcon(it.art, q) : it.i ? `<i class="ra ra-${it.i} ic"></i>` : `<span class="ic">${svgIcon(it.v)}</span>`;
