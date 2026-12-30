/**
 * Подвижный слой карты: дорога, точки дропа, флаги, метка героя.
 */
import { QUEST_LEVELS } from '../../../data/sources.js';

/* Уровни точек дропа с мобов */
export const MOB_LEVELS = [4, 7, 13, 15, 17, 23, 26, 28, 33, 36, 38, 43, 47];

/* Дорога: вся и пройденная часть */
export const roadLine = (X, Y, c, q) => {
  const path = (a, b) => {
    let d = '';
    for (let l = a; l <= b + 0.001; l += 0.5) d += (d ? 'L' : 'M') + X(l).toFixed(1) + ' ' + Y(l).toFixed(1);
    return d;
  };
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="${path(1, 50)}" stroke="#3b2408" stroke-width="${19 * q}" opacity=".35" transform="translate(0 3)"/>
      <path d="${path(1, 50)}" stroke="#4a2f14" stroke-width="${17 * q}"/>
      <path d="${path(1, 50)}" stroke="#f7e6b8" stroke-width="${13 * q}"/>
      <path d="${path(1, 50)}" stroke="#b68c50" stroke-width="2.500" stroke-dasharray="7 9"/>
      <path d="${path(1, c)}" stroke="#ff7a4d" stroke-width="${22 * q}" opacity=".35"/>
      <path d="${path(1, c)}" stroke="#a3221f" stroke-width="${10 * q}"/>
      <path d="${path(1, c)}" stroke="#ffb08c" stroke-width="${2.5 * q}" transform="translate(0 -2)"/>
    </g>`;
};

/* Точки дропа с мобов */
export const mobDots = (X, Y, c, sm) =>
  MOB_LEVELS.map(l => {
    const x = X(l),
      y = Y(l),
      r = sm ? 5 : 8.5,
      on = l <= c;
    return `<circle cx="${x}" cy="${y + 2}" r="${r + 1}" fill="#2a1c10" opacity=".5"/>
      <circle cx="${x}" cy="${y}" r="${r}" fill="${on ? '#4f9a3e' : '#a88c55'}" stroke="#2a1c10" stroke-width="2"/>
      <ellipse cx="${x - r * 0.25}" cy="${y - r * 0.35}" rx="${r * 0.45}" ry="${r * 0.3}" fill="#fff" opacity=".7"/>
      ${sm ? '' : `<text x="${x}" y="${y + 30}" font-size="16" font-weight="700" text-anchor="middle" stroke="#f3e0b0" stroke-width="4" paint-order="stroke">${l}</text>`}`;
  }).join('');

/* Флаги сюжетных наград */
export const questFlags = (X, Y, c, sm) =>
  QUEST_LEVELS.map(l => {
    const x = X(l),
      y = Y(l),
      on = l <= c,
      h = sm && l === 45 ? 96 : sm ? 50 : 66,
      d = l === 50 ? -1 : 1,
      w = (sm ? 28 : 42) * d,
      t = sm ? 20 : 28;
    return `<ellipse cx="${x + 3}" cy="${y + 2}" rx="11" ry="4" fill="#2a1c10" opacity=".45"/>
      <path d="M${x} ${y}V${y - h}" stroke="#2f1b0c" stroke-width="5" stroke-linecap="round"/>
      <path d="M${x - 1} ${y - 2}V${y - h}" stroke="#c99a55" stroke-width="1.600"/>
      <circle cx="${x}" cy="${y - h - 3}" r="4.500" fill="#f0c878" stroke="#2f1b0c" stroke-width="1.500"/>
      <path d="M${x} ${y - h}q${w * 0.3}-6 ${w * 0.55} 0t${w * 0.45} 0l${-w * 0.18} ${t / 2} ${w * 0.18} ${t / 2}q${-w * 0.2} 5 ${-w * 0.45} 0t${-w * 0.55} 0z" fill="${on ? 'url(#mr)' : '#c4a565'}" stroke="#2f1b0c" stroke-width="2" stroke-linejoin="round"/>
      <text x="${x + w * 0.42}" y="${y - h + t * 0.72}" font-size="${sm ? 15 : 20}" font-weight="800" text-anchor="middle" style="fill:${on ? '#fff3d0' : '#2a1c10'}">${l}</text>`;
  }).join('');

/* Метка героя */
export const heroPin = (
  cx,
  cy,
  c,
  sm,
) => `<ellipse cx="${cx + 4}" cy="${cy + 4}" rx="17" ry="6" fill="#2a1c10" opacity=".5"/>
  <g transform="translate(${cx} ${cy}) scale(${sm ? 0.8 : 1})">
    <path d="M0 0Q-26-26 -22-46Q-16-66 0-66Q16-66 22-46Q26-26 0 0z" fill="url(#mr)" stroke="#fff3d0" stroke-width="3.500"/>
    <path d="M0 0Q26-26 22-46Q16-66 0-66z" fill="#000" opacity=".2"/>
    <circle cy="-43" r="14" fill="#fff3d0"/>
    <text y="-37" text-anchor="middle" font-size="18" font-weight="800" style="fill:#7d1613">${c}</text>
  </g>`;
