/**
 * Раскладки вещей по слотам сетов: какие числовые бонусы сетов можно собрать вместе.
 * Полный перебор, но из раскладок с одинаковыми бонусами остается та, где меньше всего замен.
 */
import { BOSS_ITEMS, BOSS_TRIO } from '../../data/boss-items.js';
import { SETS } from '../../data/sets.js';

const thresholds = (bonuses, live) => Object.keys(bonuses).filter(n => Object.keys(bonuses[n][1] || {}).some(id => live.has(id)));

/* [{ k: слот -> вид, on: включенные бонусы }]. Первая раскладка - та, что надета */
export function layouts(model, now = model.start.k) {
  const { c, live } = model,
    setSlots = model.setSlots.filter(s => model.open.includes(s)),
    kinds = SETS[c].map((_, i) => String(i)),
    /* бонусы, которые меняют оценку: [вид, порог] */
    bonus = [
      ...kinds.flatMap(k => thresholds(SETS[c][k][5], live).map(n => [k, +n])),
      ...thresholds(BOSS_TRIO[c][1], live).map(n => ['trio', +n]),
    ],
    cnt = { trio: 0, b: 0, n: 0, ...Object.fromEntries(kinds.map(k => [k, 0])) },
    shut = model.setSlots.filter(s => !setSlots.includes(s)),
    trio = setSlots.map(s => (BOSS_ITEMS[c][s][3] ? 1 : 0)),
    pick = [],
    found = new Map();
  for (const s of shut) {
    cnt[now[s]]++;
    if (now[s] === 'b' && BOSS_ITEMS[c][s][3]) cnt.trio++;
  }
  const visit = (i, moves) => {
    if (i < setSlots.length) {
      const was = now[setSlots[i]];
      for (const k of [was, ...kinds, 'b']) {
        if (k === was && pick.length > i) continue;
        pick[i] = k;
        cnt[k]++;
        if (k === 'b') cnt.trio += trio[i];
        visit(i + 1, moves + (k === was ? 0 : 1));
        cnt[k]--;
        if (k === 'b') cnt.trio -= trio[i];
      }
      pick.length = i;
      return;
    }
    let key = 0;
    for (const [k, n] of bonus) key = key * 2 + (cnt[k] >= n ? 1 : 0);
    /* шлем с босса у мага добавляет снаряд, это считает power */
    if (c === 'm') key = key * 2 + (setSlots.includes('head') && pick[setSlots.indexOf('head')] === 'b' ? 1 : 0);
    const old = found.get(key);
    if (!old || moves < old.moves) found.set(key, { key, moves, pick: [...pick] });
  };
  visit(0, 0);
  return [...found.values()]
    .sort((a, b) => a.moves - b.moves || b.key - a.key)
    .map(({ key, pick: p }) => ({ key, k: { ...now, ...Object.fromEntries(setSlots.map((s, i) => [s, p[i]])) } }));
}

/* Раскладки, чей набор бонусов не входит целиком в другой: с них начинаются отдельные поиски */
export const richest = list =>
  list.filter(a => !list.some(b => b !== a && (Number(a.key) & Number(b.key)) === a.key && b.key !== a.key));
