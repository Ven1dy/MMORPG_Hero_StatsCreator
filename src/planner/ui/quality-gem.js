/**
 * Камень качества.
 */
import { QUALITY } from '../data/quality.js';
import { mixColor } from './color.js';

/* Камень качества: чем выше качество, тем больше граней и золота */
export const qualityGem = q => {
  const n = q < 2 ? 5 : q < 5 ? 6 : q < 8 ? 8 : 10,
    R = q < 2 ? 21 : q < 5 ? 23 : 21,
    c = QUALITY[q].c,
    o = [],
    m = [],
    hi = q > 4;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n,
      k = q >= 8 && i % 2 ? 0.62 : 1,
      j = q === 0 ? 1 - ((i * 7) % 3) * 0.09 : 1;
    o.push([32 + Math.cos(a) * R * k * j, 32 + Math.sin(a) * R * k * j]);
    m.push([32 + Math.cos(a) * R * (q > 7 ? 0.38 : 0.54), 32 + Math.sin(a) * R * (q > 7 ? 0.38 : 0.54)]);
  }
  const P = a => a.map(p => p.map(x => x.toFixed(1)).join()).join(' ');
  /* грань светлее, если смотрит вверх и влево */
  const f = (p, i, k) => {
    const a = -Math.PI / 2 + ((i + 0.5) * 2 * Math.PI) / n,
      l = Math.cos(a + 2.2);
    return `<polygon points="${P(p)}" fill="${l > 0 ? mixColor(c, '#ffffff', l * 0.72 * k) : mixColor(c, q > 8 ? '#7a4a6a' : '#04090b', -l * 0.72 * k)}"/>`;
  };
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${q > 8 ? `<circle cx="32" cy="32" r="29" fill="none" stroke="url(#gold)" stroke-width="2.500"/>` : ''}${q > 5 ? `<path d="M32 1l4.500 9h-9zM32 63l4.500-9h-9zM1 32l9-4.500v9zM63 32l-9-4.500v9z" fill="url(#gold)" stroke="#1b0f04" stroke-width=".8"/>` : ''}
      ${hi ? `<polygon points="${P(o.map(([x, y]) => [32 + (x - 32) * 1.17, 32 + (y - 32) * 1.17]))}" fill="url(#gold)" stroke="#1b0f04" stroke-width="1" stroke-linejoin="round"/>` : ''}
      <polygon points="${P(o)}" fill="${c}" stroke="#04090b" stroke-width="${hi ? 1 : 2.2}" stroke-linejoin="round"/>${o.map((p, i) => f([p, o[(i + 1) % n], m[(i + 1) % n], m[i]], i, 1)).join('')}
      <polygon points="${P(m)}" fill="url(#t${q})"/>
      <polygon points="${P(m)}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".8"/>${q ? '<path d="M24 27q3-6 10-7-6 3-8 8z" fill="#fff" opacity=".95"/>' : '<path d="M22 14l8 13-7 8 12 16M30 27l10-4" fill="none" stroke="#120c08" stroke-width="3"/>'}</svg>`;
};
