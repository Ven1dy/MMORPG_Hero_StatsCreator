/**
 * Как одет герой: облик, плащ и цвет по надетым вещам.
 */
import { CLASSES } from '../data/classes.js';
import { ENDGAME_QUALITY, MAX_LEVEL } from '../data/game.js';
import { SETS } from '../data/sets.js';
import { SET_SLOTS } from '../data/slots.js';
import { hero, slotQuality } from '../state.js';
import { totals } from '../totals.js';

export const accentColor = () => {
  const b = hero.by[hero.cls],
    k = mainSet();
  return totals.items.some(x => x.set !== undefined || x.trio) && k !== null
    ? SETS[hero.cls][k][3]
    : CLASSES[hero.cls].c;
};

export const mainSet = () => {
  const e = Object.entries(totals.cnt).sort((a, b) => b[1] - a[1])[0];
  return e ? +e[0] : null;
};

export function heroLook() {
  const q = SET_SLOTS.reduce((a, s) => a + slotQuality(s), 0) / SET_SLOTS.length,
    X = CLASSES[hero.cls],
    k = mainSet();
  if (q < 2.5) return [0, null];
  if (q < 5.5) return [1, X.cloak[0]];
  if (k === null) {
    const b =
      hero.lv >= MAX_LEVEL &&
      SET_SLOTS.some(s => hero.by[hero.cls].k[s] === 'b' && slotQuality(s) >= ENDGAME_QUALITY);
    return [b ? 3 : 1, X.cloak[b ? 2 : 0]];
  }
  return [2 + k, X.cloak[1 + k]];
}
