/**
 * Рисованный предмет: виден, пока 3D не загрузилось или недоступно.
 */
import { $ } from '../../../core/dom.js';
import { QUALITY } from '../../data/quality.js';
import { amuletSvg, shieldSvg, swordSvg } from './art-items.js';
import { itemScene } from './item-scene.js';
import { state } from '../../state.js';
import { mixColor } from '../../ui/color.js';

export const ITEM_KINDS = [
  ['Оружие', 'broadsword', swordSvg],
  ['Броня', 'heavy-shield', shieldSvg],
  ['Бижутерия', 'gem-pendant', amuletSvg],
];

export function renderArt() {
  if (itemScene) {
    itemScene.set();
    return;
  }
  const q = state.q,
    c = QUALITY[q].c;
  let o = `<defs>
      <radialGradient id="gl">
        <stop offset="0" stop-color="${c}" stop-opacity="${(0.12 + q * 0.06).toFixed(2)}"/>
        <stop offset="1" stop-color="${c}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="300" cy="280" r="${230 + q * 9}" fill="url(#gl)"/>`;
  if (q > 8)
    o += `<g class="spin">
        ${Array.from({ length: 18 }, (_, i) => `<path d="M300 280L${i % 2 ? 288 : 280}-20h${i % 2 ? 24 : 40}z" transform="rotate(${i * 20} 300 280)" fill="${c}" opacity="${i % 2 ? 0.1 : 0.17}"/>`).join('')}
      </g>`;
  if (q > 7)
    o += `<g class="spin back" fill="none" stroke="${c}">
        <circle cx="300" cy="280" r="252" stroke-width="3"/>
        <circle cx="300" cy="280" r="234" stroke-width="1.500"/>
        ${Array.from({ length: 24 }, (_, i) => `<path d="M300 34v${i % 3 ? 8 : 18}" transform="rotate(${i * 15} 300 280)" stroke-width="${i % 3 ? 2 : 5}"/>`).join('')}
      </g>`;
  if (q > 5)
    o += `<path d="M300 540C180 530 116 420 160 306c10 34 26 50 48 54-34-96-4-180 52-244-4 54 8 88 40 120 32-32 44-66 40-120 56 64 86 148 52 244 22-4 38-20 48-54 44 114-20 224-140 234z" fill="${c}" opacity=".2"/>`;
  o += `<g class="bob">${ITEM_KINDS[state.kind][2](q, c)}</g>`;
  if (q > 6)
    o += `<g class="spin">
        ${[20, 95, 160, 230, 300]
          .slice(0, q - 4)
          .map(
            (a, i) =>
              `<path d="M300 ${62 - (i % 2) * 18}l11 20-11 26-11-26z" transform="rotate(${a} 300 280)" fill="${mixColor(c, '#ffffff', 0.35)}"/>`,
          )
          .join('')}
      </g>`;
  if (q > 9)
    o += [
      [90, 120, 16],
      [520, 96, 20],
      [70, 380, 12],
      [536, 400, 15],
      [430, 40, 10],
      [180, 30, 11],
    ]
      .map(
        ([x, y, r]) =>
          `<path d="M${x} ${y - r * 1.8}Q${x} ${y} ${x + r * 1.8} ${y}Q${x} ${y} ${x} ${y + r * 1.8}Q${x} ${y} ${x - r * 1.8} ${y}Q${x} ${y} ${x} ${y - r * 1.8}z" fill="#fff"/>`,
      )
      .join('');
  $('art').innerHTML = o;
}
