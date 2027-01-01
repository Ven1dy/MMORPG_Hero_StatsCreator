/**
 * Дорога, вехи сюжетных наград и метка героя.
 */
import { QUEST_LEVELS } from '../../../data/sources.js';

/* Линия дороги от уровня a до b */
const line = (X, Y, a, b) => {
  let d = '';
  for (let l = a; l <= b + 0.001; l += 0.5) d += `${d ? 'L' : 'M'}${X(l).toFixed(1)} ${Y(l).toFixed(1)}`;
  return d;
};

/* Вся дорога: темное полотно под светящейся частью. Тянется за края карты */
export const roadBed = (X, Y, k) => {
  const d = line(X, Y, -3, 54);
  return `<g fill="none" stroke-linejoin="round"><path d="${d}" stroke="#000" stroke-width="${15 * k}" opacity=".5"/><path d="${d}" stroke="#6b5537" stroke-width="${10 * k}"/><path d="${d}" stroke="#c2a26b" stroke-width="${1.6 * k}" stroke-dasharray="${5 * k} ${9 * k}" opacity=".8"/></g>`;
};

/* Пройденная часть: золотой свет */
export const roadLight = (X, Y, k, c) => {
  const d = line(X, Y, -3, c);
  return `<g fill="none" stroke-linejoin="round"><path d="${d}" stroke="#ffb13d" stroke-width="${24 * k}" opacity=".2"/><path d="${d}" stroke="#ffab2e" stroke-width="${12 * k}" opacity=".6"/><path d="${d}" stroke="#ffe3a1" stroke-width="${6.5 * k}"/><path d="${d}" stroke="#fffaf0" stroke-width="${2.2 * k}"/></g>`;
};

/* Вехи: кристалл на столбе. Пройденные горят, остальные ждут в темноте */
export const beacons = (X, Y, k, c) =>
  QUEST_LEVELS.map(l => {
    const on = l <= c;
    return `<g transform="translate(${X(l).toFixed(1)} ${Y(l).toFixed(1)}) scale(${k})">
        ${on ? '<circle cy="-31" r="34" fill="url(#rd-lamp)"/>' : ''}
        <ellipse rx="9" ry="3.500" fill="#000" opacity=".5"/><path d="M-3.500 0L-2-22H2L3.500 0z" fill="${on ? '#8a5c25' : '#33414a'}" stroke="#0b0704"/>
        <path d="M0-43L7-31L0-19L-7-31z" fill="${on ? '#ffc954' : '#5b7480'}" stroke="#120b05" stroke-width="1.500"/><path d="M0-43L-7-31L0-27z" fill="#fff" opacity="${on ? 0.85 : 0.3}"/>
        ${l === c ? '' : `<text y="-50" font-size="${k < 1 ? 21 : 17}" fill="${on ? '#ffe7ae' : '#a9bcc4'}">${l}</text>`}
      </g>`;
  }).join('');

/* Метка героя: столб света и медальон с уровнем */
export const heroPin = (x, y, k, c) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})">
    <ellipse rx="46" ry="15" fill="url(#rd-lamp)"/><path d="M-10 0L-4-58H4L10 0z" fill="url(#rd-beam)"/>
    <circle cy="-82" r="62" fill="url(#rd-lamp)" opacity=".75"/>
    <path d="M0-45L-9-59H9z" fill="url(#gold)" stroke="#2a1705"/>
    <circle cy="-82" r="27" fill="url(#gold)" stroke="#2a1705" stroke-width="1.500"/><circle cy="-82" r="21.500" fill="url(#rd-ruby)" stroke="#2a0808" stroke-width="1.500"/>
    <path d="M-16-90Q-10-101 2-101Q-8-96-12-87z" fill="#fff" opacity=".4"/>
    <text y="-73.500" font-size="25" fill="#fff6dc">${c}</text>
  </g>`;

export const pinColors = `<defs><linearGradient id="rd-beam" x2="0" y2="1"><stop stop-color="#fff3cf" stop-opacity=".95"/><stop offset="1" stop-color="#ffc954" stop-opacity=".25"/></linearGradient>
  <radialGradient id="rd-ruby" cy=".3"><stop stop-color="#f2604c"/><stop offset=".6" stop-color="#a5201c"/><stop offset="1" stop-color="#560c0e"/></radialGradient></defs>`;
