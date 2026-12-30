/**
 * Колесо: лучи, ступени капа, середина.
 */
import { plural } from '../../../core/text.js';
import { PROFESSIONS } from '../../data/professions.js';
import { glyphs } from './glyphs.js';
import { RING_RADII } from './wheel-disk.js';
import { state } from '../../state.js';
import { mixColor } from '../../ui/color.js';

/* Ступени капа и радиусы колец */
export const CAP_STEPS = [10, 20, 30, 40, 50];

/* Одна ступень капа на луче */
export const capNode = (i, l, j, x, y, lt) => {
  const p = PROFESSIONS[i],
    s = state.prof[i],
    on = s.cap >= l,
    done = s.lv >= l,
    R = 15.5 + j * 1.4,
    X = x(RING_RADII[j]),
    Y = y(RING_RADII[j]);
  return `<g role="button" tabindex="${j && i === state.ps ? 0 : -1}" data-node="${i}-${l}" aria-label="${p.n}: кап ${l}">
      ${done ? `<circle cx="${X}" cy="${Y}" r="${R + 9}" fill="${p.c}" opacity=".22"/>` : ''}
      <circle cx="${X}" cy="${Y + 3}" r="${R + 2}" fill="#000" opacity=".55"/>
      <circle class="hit" cx="${X}" cy="${Y}" r="${R + 2}" fill="${done ? `url(#p${i})` : on ? mixColor(p.c, '#0f2327', 0.7) : '#0c1c20'}" stroke="${done ? lt : on ? p.c : '#4f7c86'}" stroke-width="2.500"/>
      ${done ? `<ellipse cx="${X}" cy="${Y - R * 0.5}" rx="${R * 0.62}" ry="${R * 0.3}" fill="#fff" opacity=".5"/>` : ''}
      <text x="${X}" y="${Y + 5.5}" text-anchor="middle" font-size="16" font-weight="800" fill="${done ? '#0b1517' : on ? '#f3ead6' : '#a9c0bd'}">${l}</text>
    </g>`;
};

/* Значок профессии на конце луча */
export const professionNode = (i, a, x, y, lt, sm) => {
  const p = PROFESSIONS[i],
    X = x(332),
    Y = y(332),
    sel = i === state.ps;
  return `<g role="button" tabindex="0" data-prof="${i}" aria-label="${p.n}">
      ${
        sel
          ? `<circle cx="${X}" cy="${Y}" r="48" fill="${p.c}" opacity=".16"/>
            <circle cx="${X}" cy="${Y}" r="41" fill="${p.c}" opacity=".3"/>`
          : ''
      }
      <circle cx="${X}" cy="${Y + 4}" r="35" fill="#000" opacity=".55"/>
      <circle cx="${X}" cy="${Y}" r="34" fill="url(#gold)" stroke="#1b0f04" stroke-width="1.500"/>
      <circle class="hit" cx="${X}" cy="${Y}" r="28" fill="${sel ? `url(#p${i})` : '#10262c'}" stroke="#1b0f04" stroke-width="2"/>
      <g filter="url(#vol)">
        <text x="${X}" y="${Y + 12}" text-anchor="middle" font-size="35" style="font-family:RPGAwesome" fill="${sel ? mixColor(p.c, '#0b1517', 0.82) : p.c}">${glyphs[p.i] || ''}</text>
      </g>
      ${sm ? '' : `<text x="${X}" y="${Math.sin(a) < -0.1 ? Y - 44 : Y + 57}" text-anchor="middle" font-size="20" font-weight="${sel ? 800 : 700}" fill="${sel ? lt : '#f7eeda'}" stroke="#070f12" stroke-width="5" paint-order="stroke">${p.n}</text>`}
    </g>`;
};

/* Луч профессии: линия опыта, ступени капа и значок */
export const professionSpoke = (p, i, cx, cy, sm) => {
  const n = PROFESSIONS.length,
    a = -Math.PI / 2 + (i * 2 * Math.PI) / n,
    x = r => cx + Math.cos(a) * r,
    y = r => cy + Math.sin(a) * r,
    s = state.prof[i],
    rl = l =>
      l <= 10
        ? 66 + ((RING_RADII[0] - 66) * l) / 10
        : RING_RADII[0] + ((l - 10) / 40) * (RING_RADII[4] - RING_RADII[0]),
    ln = (r, c, w, e = '') =>
      `<path d="M${x(66)} ${y(66)}L${x(r)} ${y(r)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${e}/>`,
    lt = mixColor(p.c, '#ffffff', 0.6);
  return (
    ln(RING_RADII[4], '#050d0f', 11) +
    ln(RING_RADII[4], '#2b525b', 5) +
    ln(rl(s.cap), p.c, 5, 'opacity=".45"') +
    ln(rl(s.lv), p.c, 26, 'opacity=".13"') +
    ln(rl(s.lv), p.c, 17, 'opacity=".3"') +
    ln(rl(s.lv), p.c, 9) +
    ln(rl(s.lv), lt, 3) +
    CAP_STEPS.map((l, j) => capNode(i, l, j, x, y, lt)).join('') +
    professionNode(i, a, x, y, lt, sm)
  );
};

/* Середина колеса: свободные очки */
export const wheelHub = (cx, cy, left) => `<circle cx="${cx}" cy="${cy + 4}" r="66" fill="#000" opacity=".5"/>
  <circle cx="${cx}" cy="${cy}" r="65" fill="url(#gold)" stroke="#1b0f04" stroke-width="2"/>
  <circle cx="${cx}" cy="${cy}" r="55" fill="url(#wo)" stroke="#1b0f04" stroke-width="2.500"/>
  <circle cx="${cx}" cy="${cy}" r="42" fill="#04191f" opacity=".5"/>
  <text x="${cx}" y="${cy + 10}" text-anchor="middle" font-size="48" style="font-family:Forum,serif" fill="#fff">${left}</text>
  <text x="${cx}" y="${cy + 30}" text-anchor="middle" font-size="16" font-weight="700" fill="#e4f6f8">${plural(left, 'очко', 'очка', 'очков')}</text>`;
