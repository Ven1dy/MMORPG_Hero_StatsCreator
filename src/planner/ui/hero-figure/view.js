/**
 * Герой в надетой экипировке из слоев Classic Idle.
 */
import { ITEMS } from '../../data/items.js';
import { QUALITY } from '../../data/quality.js';
import { state } from '../../state.js';

/* герой из Classic Idle: слои лежат на одном холсте 256x384, оружие ставится по точке хвата */
export const HELD_WEAPONS = {
  sword: [61, 210, 30, 172],
  axe: [58, 155, 41, 121],
  mace: [32, 150, 16, 112],
  bow: [35, 238, 13, 120],
  staff: [30, 326, 16, 162],
};

/* Ниша, свет и постамент. gc - цвет лучшей вещи, best - ее качество */
export const nicheSvg = (gc, best) => `<svg viewBox="0 -22 260 372" aria-hidden="true">
    <defs>
      <radialGradient id="dg">
        <stop offset="0" stop-color="${gc}" stop-opacity="${best < 0 ? 0.3 : 0.2 + best * 0.05}"/>
        <stop offset="1" stop-color="${gc}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="nic" x2="0" y2="1">
        <stop stop-color="#0a1a1f"/>
        <stop offset="1" stop-color="#1f454f"/>
      </linearGradient>
      <linearGradient id="ped" x2="1" y2="0">
        <stop stop-color="#55808a"/>
        <stop offset=".45" stop-color="#2b4d56"/>
        <stop offset="1" stop-color="#0d2026"/>
      </linearGradient>
    </defs>
    <path d="M12 312V104Q12-18 130-18T248 104V312z" fill="url(#gold)" stroke="#1b0f04" stroke-width="2"/>
    <path d="M22 312V106Q22-8 130-8T238 106V312z" fill="url(#nic)" stroke="#1b0f04" stroke-width="2"/>
    <path d="M130-8L46 312H214z" fill="${gc}" opacity=".13"/>
    <ellipse cx="130" cy="150" rx="112" ry="150" fill="url(#dg)"/>
    <path d="M34 312v18a96 18 0 0 0 192 0v-18z" fill="url(#ped)" stroke="#071013" stroke-width="2"/>
    <ellipse cx="130" cy="312" rx="96" ry="18" fill="#3f6b75" stroke="#071013" stroke-width="2"/>
    <ellipse cx="130" cy="312" rx="80" ry="13" fill="none" stroke="${gc}" stroke-width="2.500"/>
    <ellipse cx="130" cy="313" rx="62" ry="9" fill="#04090b" opacity=".6"/>
  </svg>`;

export function heroFigure() {
  const W = state.worn,
    best = Math.max(-1, ...Object.values(W).map(x => x.q)),
    gc = best >= 0 ? QUALITY[best].c : '#2c484e';
  const st = w => `--c:${QUALITY[w.q].c};--gl:${w.q < 3 ? 0 : 1 + w.q * 0.6}`,
    lay = (n, k, x = '') => (W[k] ? `<img src="img/planner/h-${n}.webp" alt="" style="${st(W[k])}${x}">` : '');
  const hand = W.weapon && ITEMS[W.weapon.t].d,
    H = HELD_WEAPONS[hand];
  return `${nicheSvg(gc, best)}
    <div class="hc">${lay('wings', 'wings', ';left:-7%;top:-3.1%')}${lay('cloak', 'cloak')}<img src="img/planner/h-body.webp" alt="">${lay('legs', 'legs')}${lay('feet', 'feet')}${lay('chest', 'chest')}${lay('hands', 'hands')}${lay('head', 'head')}
      ${H ? `<img src="img/planner/w-${hand}.webp" alt="" style="${st(W.weapon)};left:${(202 - H[2]) / 2.56}%;top:${(137 - H[3]) / 3.84}%;width:${H[0] / 2.56}%;height:${H[1] / 3.84}%"><img class="fist" src="img/planner/h-body.webp" alt="">${W.hands ? '<img class="fist" src="img/planner/h-hands.webp" alt="">' : ''}` : ''}
      ${W.off ? `<img class="free" src="img/planner/s-shield.webp" alt="" style="${st(W.off)};left:11%;top:42%;width:34%">` : ''}${W.spirit ? `<img class="free bob" src="img/planner/s-spirit.webp" alt="" style="${st(W.spirit)};left:-1%;top:2%;width:28%">` : ''}
    </div>
    ${W.pet ? `<span class="med" style="${st(W.pet)};left:2%"><img src="img/planner/s-pet.webp" alt=""></span>` : ''}${W.mount ? `<span class="med" style="${st(W.mount)};right:2%"><img src="img/planner/s-mount.webp" alt=""></span>` : ''}`;
}
