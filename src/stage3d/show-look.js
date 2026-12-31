/**
 * Показать набор: сравнить с прошлым и перестроить только изменившееся.
 */
import { buildModel } from './hero/figure.js';
import { syncParts } from './hero/parts.js';
import { applyQuality, paintHall } from './paint.js';
import { startBurst } from './render/burst.js';
import { renderOnce } from './render/loop.js';

/* Показать набор. n: { cls, armor, color, q, weapon, shield, wings, spirit, pet, mount }.
   armor - вещи по слотам { q, accent }, пустой слот - null. weapon - { i, c, q } оружие класса номер i
   или { kind, q } вещь кузницы. shield - { c, q } или { kind, q }. wings и spirit - { k, q }, k - номер вида.
   pet и mount - { k, q }, k - имя зверя */
export function showLook(stage, n) {
  const o = stage.look,
    z = { q: 5, armor: {}, ...n },
    ch = k => !o || JSON.stringify(o[k]) !== JSON.stringify(z[k]);
  stage.look = z;
  const who = ch('cls');
  if (ch('color')) paintHall(stage, z);
  if (ch('q')) applyQuality(stage, z);
  if (who || ch('armor')) buildModel(stage);
  syncParts(stage);
  if (!who && JSON.stringify(o) !== JSON.stringify(z)) startBurst(stage, 0.45);
  renderOnce(stage);
}
