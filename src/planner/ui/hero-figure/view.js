/**
 * Герой в надетой экипировке: слои брони, оружие в руках и зал за спиной.
 */
import { ARMOR_LAYERS, BARE_LAYERS } from '../../data/hero-layers.js';
import { ITEMS } from '../../data/items.js';
import { QUALITY } from '../../data/quality.js';
import { state } from '../../state.js';
import { heldStyle, isShield, shieldStyle } from './held.js';

/* Порядок брони снизу вверх. У пустых мест из BARE видно тело */
const ORDER = ['feet', 'legs', 'hands', 'chest', 'belt', 'bracers', 'shoulders', 'head'];
const BARE = { feet: 'base-feet', hands: 'base-hands', head: 'base-head' };

const place = ([x, y, w]) => `left:${x}%;top:${y}%;width:${w}%`;
const layer = (file, style, cls = '') => `<img${cls && ` class="${cls}"`} src="img/gear/body/${file}.webp" alt="" style="${style}">`;
const icon = (w, style, cls) => `<img class="${cls}" src="img/gear/icon/${ITEMS[w.t].art}-${w.q}.webp" alt="" style="${light(w)};${style}">`;

/* Свечение вещи: с качества Magic и сильнее с каждой ступенью */
const light = w => `--c:${QUALITY[w.q].c};--gl:${w.q < 3 ? 0 : 1 + w.q * 0.5}`;

const armor = (k, w, cls) =>
  w ? layer(`${k}-${w.q}`, place(ARMOR_LAYERS[k][w.q]), cls) : BARE[k] ? layer(BARE[k], place(BARE_LAYERS[BARE[k]]), cls) : '';

/* Оружие в кулаке: поверх рукояти еще раз рисуется кисть */
function weapon(W) {
  const w = W.weapon;
  if (!w) return '';
  const { art } = ITEMS[w.t];
  return isShield(art) ? icon(w, shieldStyle(art), 'arm') : icon(w, heldStyle(art, w.q), 'arm') + armor('hands', W.hands, 'fist');
}

const medal = (w, side) => (w ? `<span class="med" style="${light(w)};${side}:3%">${icon(w, '', '')}</span>` : '');

export function heroFigure() {
  const W = state.worn,
    best = Math.max(-1, ...Object.values(W).map(x => x?.q ?? -1)),
    glow = best < 0 ? '#e8b45c' : QUALITY[best].c;
  return `<div class="hall" style="--c:${glow};--k:${best < 0 ? 0.25 : 0.35 + best * 0.06}"><img src="img/gear/hall.webp" alt=""><i></i></div>
    <div class="hc">
      ${W.wings ? layer('wings-' + W.wings.q, light(W.wings), 'aura wing') : ''}${W.cloak ? layer('cloak-' + W.cloak.q, light(W.cloak), 'aura cape') : ''}
      ${layer('base', place(BARE_LAYERS.base))}${ORDER.map(k => armor(k, W[k])).join('')}
      ${weapon(W)}${W.off ? icon(W.off, shieldStyle(ITEMS[W.off.t].art), 'arm') : ''}${W.spirit ? icon(W.spirit, 'left:-12%;top:3%;width:27%', 'arm bob') : ''}
    </div>
    ${best > 4 ? `<div class="sparks" style="--c:${glow}">${'<b></b>'.repeat(6)}</div>` : ''}${medal(W.pet, 'left')}${medal(W.mount, 'right')}`;
}
