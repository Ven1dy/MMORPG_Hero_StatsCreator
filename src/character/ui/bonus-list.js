/**
 * Список бонусов сета: набранные пороги подсвечены.
 */

export const bonusList = (b, n) =>
  Object.entries(b)
    .map(([k, v]) => `<li class="${n >= k ? 'on' : ''}"><b>${k}</b><span>${v[0]}</span></li>`)
    .join('');
