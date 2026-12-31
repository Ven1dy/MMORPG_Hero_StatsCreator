/**
 * Что надето в планировщике, набором для 3D-сцены.
 */
import { MOUNT, PET, SPIRIT, wingsKind } from '../../data/hero-models.js';
import { ITEMS } from '../../data/items.js';
import { QUALITY } from '../../data/quality.js';
import { state } from '../../state.js';

/* Слоты, из которых собран доспех модели */
const ARMOR = ['head', 'shoulders', 'chest', 'bracers', 'hands', 'belt', 'legs', 'feet', 'cloak', 'back'];

/* Двуручный щит-отражатель надевают на руку, как обычный щит */
const REFLECTOR = 'reflector';

/* Качество лучшей надетой вещи; -1 - ничего не надето */
export const bestQuality = () => Math.max(-1, ...Object.values(state.worn).map(x => x?.q ?? -1));

export function wornLook() {
  const W = state.worn,
    best = Math.max(0, bestQuality()),
    held = w => w && { kind: ITEMS[w.t].art, q: w.q },
    part = (w, k) => (w ? { k, q: w.q } : null),
    weapon = held(W.weapon),
    guard = weapon?.kind === REFLECTOR;
  return {
    cls: 'w',
    armor: Object.fromEntries(ARMOR.map(s => [s, W[s] ? { q: W[s].q, accent: null } : null])),
    weapon: guard ? null : (weapon ?? null),
    shield: guard ? weapon : (held(W.off) ?? null),
    wings: W.wings ? { k: wingsKind(W.wings.q), q: W.wings.q } : null,
    pet: part(W.pet, PET),
    mount: part(W.mount, MOUNT),
    spirit: part(W.spirit, SPIRIT),
    color: QUALITY[best].c,
    q: best,
  };
}
