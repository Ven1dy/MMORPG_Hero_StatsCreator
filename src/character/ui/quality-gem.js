/**
 * Камень качества: чем выше качество, тем больше граней.
 */
import { QUALITY } from '../data/quality.js';

export function qualityGem(q) {
  const n = q < 2 ? 5 : q < 5 ? 6 : 8,
    c = QUALITY[q][1],
    P = (r, o = 0) =>
      Array.from({ length: n }, (_, i) => {
        const a = -Math.PI / 2 + ((i + o) * 2 * Math.PI) / n,
          k = q > 7 && i % 2 ? 0.7 : 1;
        return [32 + Math.cos(a) * r * k, 32 + Math.sin(a) * r * k];
      }),
    o = P(25),
    m = P(12);
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${o
    .map((p, i) => {
      const j = (i + 1) % n,
        l = Math.cos(-Math.PI / 2 + ((i + 0.5) * 2 * Math.PI) / n + 2.2);
      return `<path d="M${p}L${o[j]}L${m[j]}L${m[i]}z" fill="color-mix(in srgb,${c},${l > 0 ? '#fff' : '#05090b'} ${Math.round(Math.abs(l) * 62)}%)"/>`;
    })
    .join('')}
      <path d="M${m.join('L')}z" fill="color-mix(in srgb,${c},#fff 45%)"/>
      <path d="M${o.join('L')}z" fill="none" stroke="${q > 5 ? '#f3cf85' : '#05090b'}" stroke-width="2"/>
    </svg>`;
}
