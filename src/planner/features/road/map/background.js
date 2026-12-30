/**
 * Неподвижный слой карты: земля и вода.
 */
import { pseudoRandom, scenery } from './scenery.js';

/* Береговая линия, o - сдвиг вниз */
export const seaPath = (W, H, k, o) => {
  let d = `M-10 ${H + 12}V${H - 52 * k + o}`;
  for (let i = 0; i <= 16; i++)
    d += `Q${(W * 0.36 * (i - 0.5)) / 16} ${H - (46 + Math.sin(i * 1.9) * 13 - (i > 11 ? (i - 11) * 13 : 0)) * k + o - 6} ${(W * 0.36 * i) / 16} ${H - (44 + Math.sin(i * 1.9 + 0.8) * 11 - (i > 11 ? (i - 11) * 13 : 0)) * k + o}`;
  return d + `V${H + 12}z`;
};

/* Роза ветров */
export const compassRose = (
  W,
  sm,
) => `<g transform="translate(${W - (sm ? 34 : 62)} ${sm ? 40 : 64}) scale(${sm ? 0.5 : 0.88})">
    <circle r="46" fill="#f3e0b0" stroke="#5b3e1d" stroke-width="2"/>
    <circle r="39" fill="none" stroke="#5b3e1d" stroke-dasharray="2 4"/>
    ${[45, 135, 225, 315].map(a => `<path d="M0-32L6-6H-6z" transform="rotate(${a})" fill="#b99c62" stroke="#3b2408"/>`).join('')}${[
      0, 90, 180, 270,
    ]
      .map(
        a => `<g transform="rotate(${a})">
            <path d="M0-54L9-9H-9z" fill="${a ? '#ecd9ac' : '#c8332c'}" stroke="#3b2408" stroke-width="1.500"/>
            <path d="M0-54L9-9H0z" fill="#3b2408" opacity=".4"/>
          </g>`,
      )
      .join('')}
    <circle r="6" fill="#e9bd70" stroke="#3b2408" stroke-width="1.500"/>
  </g>`;

export const shipSvg = (W, H, k) => `<g transform="translate(${W * 0.135} ${H - 15 * k}) scale(${k * 0.92})">
    <path d="M-26-8H26q-4 15-16 16h-22q-12-2-14-16z" fill="#7a4a22" stroke="#2f1b0c" stroke-width="1.800"/>
    <path d="M0-8V-50" stroke="#2f1b0c" stroke-width="2.500"/>
    <path d="M-2-46q-24 12-18 32h18zM3-48q26 10 20 34H3z" fill="#fff0cb" stroke="#2f1b0c" stroke-width="1.600"/>
    <path d="M0-50l12 4-12 5z" fill="#c8332c"/>
  </g>`;

export const riverPath = (H, X) => {
  const x = X(26.3);
  return `M${x - 14} -4C${x + 22} ${H * 0.2} ${x - 34} ${H * 0.4} ${x + 4} ${H * 0.6}S${x - 10} ${H * 0.86} ${x + 18} ${H + 6}`;
};

/* Неподвижная часть карты: земля, вода, рисунки. Перерисовывается только при смене ширины */
export function mapBackground(W, H, sm, X, Y) {
  const k = sm ? 0.62 : 1,
    river = riverPath(H, X),
    sea = o => seaPath(W, H, k, o);
  const wash = (l, c, r) =>
    `<ellipse cx="${X(l)}" cy="${H * 0.5}" rx="${W * r}" ry="${H * 0.44}" fill="${c}"/>`;
  return `<defs>
      <filter id="wc" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${sm ? 16 : 30}"/></filter>
      <clipPath id="mc">
        <path d="M0 0H${W}V${H}H0z"/>
      </clipPath>
      <linearGradient id="mr" x2="0" y2="1">
        <stop stop-color="#e8564a"/>
        <stop offset="1" stop-color="#8d1512"/>
      </linearGradient>
    </defs>
    <g clip-path="url(#mc)">
      <g filter="url(#wc)" opacity=".62">${wash(2, '#b9c765', 0.09)}${wash(9, '#7fa848', 0.12)}${wash(20, '#eab54e', 0.12)}${wash(28.5, '#4f8f72', 0.1)}${wash(35.5, '#b9dcea', 0.12)}${wash(43, '#c4582f', 0.09)}${wash(49, '#6d3a52', 0.09)}</g>
      <path d="${river}" fill="none" stroke="#2f5b6b" stroke-width="${15 * k}"/>
      <path d="${river}" fill="none" stroke="#6fb0c0" stroke-width="${11 * k}"/>
      <path d="${river}" fill="none" stroke="#c6e6ea" stroke-width="${2 * k}" stroke-dasharray="14 12"/>
      <path d="${sea(-7)}" fill="none" stroke="#2f5b6b" stroke-width="1.500" opacity=".35"/>
      <path d="${sea(-3.5)}" fill="none" stroke="#2f5b6b" stroke-width="1.500" opacity=".6"/>
      <path d="${sea(0)}" fill="#5fa3b4" stroke="#1f414d" stroke-width="2.500"/>
      <path d="${sea(13 * k)}" fill="#3f8398" opacity=".7"/>
      ${Array.from({ length: sm ? 6 : 12 }, (_, i) => `<path d="M${W * 0.32 * pseudoRandom(i + 3)} ${H - 22 * k * pseudoRandom(i + 20) - 4}q5-5 10 0t10 0" stroke="#e4f3f0" stroke-width="1.600" fill="none" opacity=".8"/>`).join('')}${shipSvg(W, H, k)}</g>
    ${scenery(k, sm, X, Y)}${compassRose(W, sm)}<path d="M0 0H${W}V${H}H0z" fill="none" stroke="#5b3e1d" stroke-width="4"/>
    <path d="M7 7H${W - 7}V${H - 7}H7z" fill="none" stroke="#5b3e1d" stroke-width="1.300"/>`;
}
