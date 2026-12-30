/**
 * Запуск баланса: поля, сохраненные правки, пересчет героя.
 */
import { renderBadge } from './badge.js';
import { STORAGE_KEY, balance, overrideCount, setOverrides } from './overrides.js';
import { registerFields } from './register.js';
import { CLASS_IDS } from '../character/data/classes.js';
import { refreshCharacter } from '../character/render.js';
import { readJson } from '../core/storage.js';

/* Старые ручки арены (dmg, hp, def в записи mmo-duel-v1) переезжают в правила */
export function migrateDuelKnobs(s0) {
  try {
    const d = JSON.parse(localStorage.getItem('mmo-duel-v1'));
    if (d?.k) {
      for (const c of CLASS_IDS)
        for (const k of ['dmg', 'hp', 'def']) {
          const v = Math.round((d.k[c]?.[k] ?? 1) * 100);
          if (v !== 100) s0[`${c}.${k}`] ??= v;
        }
      delete d.k;
      localStorage.setItem('mmo-duel-v1', JSON.stringify(d));
    }
  } catch (e) {
    /* записи нет или она испорчена */
  }
}

export function startBalance() {
  registerFields();
  const s0 = readJson(STORAGE_KEY) || {};
  migrateDuelKnobs(s0);
  setOverrides(s0, 1);
  if (overrideCount()) refreshCharacter();
  addEventListener('hashchange', () => {
    if (location.hash === '#char' && balance.heroIsStale) {
      balance.heroIsStale = 0;
      refreshCharacter();
      renderBadge();
    }
  });
}
