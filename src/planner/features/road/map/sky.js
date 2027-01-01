/**
 * Небо панорамы: зарево над каждым краем, звезды, солнце пустыни, северное сияние, луна над замком.
 */
import { pseudoRandom, zoneGradient } from './zones.js';

const halo = (id, color) =>
  `<radialGradient id="${id}"><stop stop-color="${color}"/><stop offset=".35" stop-color="${color}" stop-opacity=".35"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;

const stars = (W, H, k) =>
  Array.from({ length: Math.round(W / 11) }, (_, i) => {
    const r = pseudoRandom(i + 300);
    return `<circle cx="${(pseudoRandom(i) * W).toFixed(1)}" cy="${(pseudoRandom(i + 99) ** 1.5 * H * 0.56).toFixed(1)}" r="${((0.5 + r * r * 1.1) * (k + 1) * 0.5).toFixed(2)}" opacity="${(0.25 + r * 0.65).toFixed(2)}"/>`;
  }).join('');

/* Лента сияния от уровня a до b на высоте y */
const ribbon = (X, a, b, y, h, shift) => {
  const top = [],
    low = [];
  for (let i = 0; i <= 24; i++) {
    const x = X(a + ((b - a) * i) / 24),
      w = y + Math.sin(i * 0.55 + shift) * h * 0.22;
    top.push(`${x.toFixed(1)} ${(w - h * (0.8 + 0.2 * Math.sin(i * 0.8 + shift))).toFixed(1)}`);
    low.unshift(`${x.toFixed(1)} ${w.toFixed(1)}`);
  }
  return `<path d="M${top.join('L')}L${low.join('L')}z" fill="url(#rd-aurora)"/>`;
};

export function sky(W, H, k, X) {
  const moon = X(46.6),
    my = H * 0.27;
  return `<defs>
      ${zoneGradient('rd-glow', 'glow', W, X)}
      <linearGradient id="rd-night" x2="0" y2="1"><stop stop-color="#050b12"/><stop offset=".3" stop-color="#071422" stop-opacity=".93"/><stop offset=".62" stop-color="#0a1c2c" stop-opacity=".42"/><stop offset=".82" stop-color="#0a1c2c" stop-opacity="0"/></linearGradient>
      <linearGradient id="rd-aurora" x2="0" y2="1"><stop stop-color="#7f9dff" stop-opacity="0"/><stop offset=".55" stop-color="#58e6d0" stop-opacity=".3"/><stop offset=".94" stop-color="#8dffce" stop-opacity=".62"/><stop offset="1" stop-color="#8dffce" stop-opacity="0"/></linearGradient>
      ${halo('rd-sun', '#ffe2a0')}${halo('rd-moon', '#cbb2ff')}${halo('rd-fire', '#ff6a2c')}${halo('rd-lamp', '#ffcf70')}
      <linearGradient id="rd-sides"><stop stop-color="#000"/><stop offset=".35" stop-color="#fff"/><stop offset=".65" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient>
      <mask id="rd-soft" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><path d="M${X(28)} 0H${X(43)}V${H}H${X(28)}z" fill="url(#rd-sides)"/></mask>
    </defs>
    <path d="M0 0H${W}V${H}H0z" fill="url(#rd-glow)"/>
    <path d="M0 0H${W}V${H}H0z" fill="url(#rd-night)"/>
    <g fill="#eef6ff">${stars(W, H, k)}</g>
    <g mask="url(#rd-soft)">${ribbon(X, 28, 43, H * 0.43, H * 0.32, 0.4)}${ribbon(X, 28, 43, H * 0.35, H * 0.24, 2.6)}</g>
    <circle cx="${X(20)}" cy="${H * 0.52}" r="${120 * k}" fill="url(#rd-sun)"/><circle cx="${X(20)}" cy="${H * 0.52}" r="${21 * k}" fill="#fff3d0"/>
    <circle cx="${moon}" cy="${my}" r="${100 * k}" fill="url(#rd-moon)" opacity=".8"/><circle cx="${moon}" cy="${my}" r="${24 * k}" fill="#efe6ff"/>
    <g fill="#c9b8ea" opacity=".7"><circle cx="${moon - 8 * k}" cy="${my - 6 * k}" r="${5 * k}"/><circle cx="${moon + 7 * k}" cy="${my + 5 * k}" r="${7 * k}"/><circle cx="${moon + 6 * k}" cy="${my - 12 * k}" r="${3 * k}"/></g>`;
}
