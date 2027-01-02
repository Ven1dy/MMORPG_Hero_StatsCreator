/**
 * Полоса эффектов одного бойца: когда каждый закончится.
 */
export function createEffects() {
  const until = new Map();
  return {
    add: (id, time) => until.set(id, time),
    remove: id => until.delete(id),
    has: id => until.has(id),
    list: () => [...until],
    clear: () => until.clear(),
    /* Убирает закончившиеся и возвращает их имена */
    expire(now) {
      const gone = [...until].filter(([, t]) => now >= t).map(([id]) => id);
      for (const id of gone) until.delete(id);
      return gone;
    },
  };
}

/* Остаток времени под иконкой: 26 хв, 7 с, у бессрочных пусто */
export function shortTime(ms) {
  if (!Number.isFinite(ms)) return '';
  return ms > 90000 ? `${Math.ceil(ms / 60000)} хв` : `${Math.max(1, Math.ceil(ms / 1000))} с`;
}
