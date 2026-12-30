/**
 * Тексты эффектов: подставляет числа из EFFECTS в метки вида {w0v}
 * и обновляет числа в элементах страницы с data-r.
 */
import { BOSS_ITEMS, BOSS_TRIO } from '../data/boss-items.js';
import { CLASSES } from '../data/classes.js';
import { EFFECTS, GAME } from '../data/game.js';
import { SECONDARY } from '../data/secondary.js';
import { SETS } from '../data/sets.js';
import { STATS } from '../data/stats.js';
import { WEAPONS } from '../data/weapons.js';
import { formatNumber } from '../../core/text.js';

/* тексты эффектов собираются из меток каждый раз, когда меняются числа */
export const effectTemplates = [];

export const rememberTemplate = (o, k) => {
  if (typeof o[k] === 'string' && /\{\w+\}/.test(o[k])) effectTemplates.push([o, k, o[k]]);
};

for (const c in CLASSES) {
  WEAPONS[c].forEach(x => rememberTemplate(x, 3));
  for (const s in BOSS_ITEMS[c]) rememberTemplate(BOSS_ITEMS[c][s], 2);
  for (const b of [...SETS[c].map(x => x[5]), BOSS_TRIO[c][1]]) for (const k in b) rememberTemplate(b[k], 0);
}

export function refreshTexts() {
  for (const [o, k, t] of effectTemplates) o[k] = t.replace(/\{(\w+)\}/g, (_, p) => formatNumber(EFFECTS[p]));
  for (const [k, n] of [
    ['vit', 'здоровья'],
    ['spi', 'маны'],
  ])
    STATS[k].one = `${formatNumber(k === 'vit' ? GAME.HPV : GAME.MPS)} ${n}`;
  for (const e of document.querySelectorAll?.('[data-r]') || []) {
    const [a, b] = e.dataset.r.split('.');
    e.textContent = formatNumber(a === 'G' ? GAME[b] : SECONDARY[b][1] * (a === 'S1' ? 1 / 9 : 1));
  }
}
