/**
 * Рисованный фон первого экрана.
 */
import { $ } from '../../../core/dom.js';
import { QUALITY } from '../../data/quality.js';
import { itemScene } from './item-scene.js';
import { state } from '../../state.js';
import { mixColor } from '../../ui/color.js';

/* Рисованный фон: небо, горы, замок */
export function renderBackdrop() {
  if (itemScene) return;
  const c = QUALITY[state.q].c,
    k = 0.1 + state.q * 0.045,
    m = (a, t) => mixColor(a, c, t);
  $('scene').innerHTML = `<defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${m('#081618', k * 0.25)}"/>
        <stop offset=".72" stop-color="${m('#1c4249', k)}"/>
        <stop offset="1" stop-color="${m('#2c5b60', k * 1.3)}"/>
      </linearGradient>
    </defs>
    <rect width="1400" height="820" fill="url(#sky)"/>
    ${Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 397) % 1400}" cy="${(i * 181) % 360}" r="${i % 5 ? 1.2 : 2.2}" fill="#f3ead6" opacity="${0.3 + (i % 4) * 0.15}"/>`).join('')}
    <path d="M0 560L120 440l70 60 130-170 90 110 80-60 150 190 120-120 110 90 160-230 120 150 90-70 160 160V820H0z" fill="${m('#24494f', k * 0.7)}"/>
    <path d="M320 330L274 390l24-10 16 18 22-20 29 7zM1030 310L985 374l22-8 18 20 24-22 29 6z" fill="${m('#7f9ea0', k * 0.7)}" opacity=".6"/>
    <path d="M0 640q160-90 330-40t330 10 330-30 410 20V820H0z" fill="${m('#16343a', k * 0.4)}"/>
    <g fill="${m('#10292e', k * 0.25)}">
      <path transform="translate(1010 20)" d="M90 640V470h14v-16h12v16h14v-16h12v16h14v80h40V400l28-60 28 60v110h34v-50h12v-14h12v14h14v-14h12v14h14v180z"/>
      <path d="M0 700q180-90 420-60t420 60 560-70V820H0z"/>
    </g>
    <g fill="${c}" opacity=".85" transform="translate(1010 20)">
      <path d="M216 430h16v26h-16zM106 500h10v18h-10zM310 500h10v18h-10zM216 540h10v18h-10z"/>
    </g>
    <g fill="#0b1d20">
      <path d="M0 770q300-60 700-34t700-26V820H0z"/>
      ${[30, 78, 1180, 1232, 1290, 1346].map((x, i) => `<path d="M${x} ${640 + (i % 3) * 24}l34 70h-16l26 50h-88l26-50h-16z"/>`).join('')}
    </g>`;
}
