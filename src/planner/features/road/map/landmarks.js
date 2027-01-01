/**
 * Ориентиры панорамы: дома, пирамида, снежный пик, вулкан, замок. Точка 0 0 - середина основания.
 */

export const HOUSE = `<path d="M-15 0V-15H15V0z" fill="#3b2a22"/><path d="M3 0V-15H15V0z" fill="#000" opacity=".3"/>
  <path d="M-20-13L0-31L20-13z" fill="#7a3a2c"/><path d="M0-31L20-13H6z" fill="#000" opacity=".28"/><path d="M8-30h5v10l-5-5z" fill="#4a322a"/>
  <circle cx="-6" cy="-7" r="15" fill="url(#rd-lamp)" opacity=".75"/><path d="M-10-11h7v7h-7zM5-11h6v7H5z" fill="#ffdf8f"/>`;

export const PYRAMID = `<path d="M-62 0L0-66L10 0z" fill="#e0a958"/><path d="M0-66L62 0H10z" fill="#7a4c24"/>
  <path d="M-46-17H7M-31-33H5M-16-49H2.500" stroke="#8a5a2b" stroke-width="1.600" opacity=".7"/><path d="M-11-54L0-66L9-56L2-53z" fill="#ffe9ad"/>`;

/* Снежный пик шириной w и высотой h */
export const peak = (w, h) => {
  const s = (x, y) => `${(x * w).toFixed(1)} ${(-y * h).toFixed(1)}`;
  return `<path d="M${s(-0.5, 0)}L${s(-0.22, 0.46)}L${s(-0.14, 0.52)}L${s(0, 1)}L${s(0.1, 0)}z" fill="#7fa8c6"/>
    <path d="M${s(0, 1)}L${s(0.17, 0.6)}L${s(0.24, 0.55)}L${s(0.5, 0)}H${s(0.1, 0).split(' ')[0]}L${s(0.02, 0.5)}z" fill="#33597a"/>
    <path d="M${s(0, 1)}L${s(-0.14, 0.52)}L${s(-0.19, 0.48)}L${s(-0.12, 0.42)}L${s(-0.08, 0.5)}L${s(-0.03, 0.34)}L${s(0.02, 0.5)}z" fill="#f4fbff"/>
    <path d="M${s(0, 1)}L${s(0.17, 0.6)}L${s(0.11, 0.55)}L${s(0.07, 0.42)}L${s(0.02, 0.5)}z" fill="#a9c9e0"/>`;
};

export const VOLCANO = `<circle cy="-96" r="92" fill="url(#rd-fire)" opacity=".85"/>
  <g fill="#1d0f14"><circle cx="5" cy="-112" r="11" opacity=".55"/><circle cx="17" cy="-128" r="15" opacity=".42"/><circle cx="36" cy="-143" r="19" opacity=".3"/><circle cx="62" cy="-155" r="22" opacity=".18"/></g>
  <path d="M-84 0L-36-58L-17-96L-6-90L6-90L18-97L40-54L88 0z" fill="#4a1c19"/><path d="M18-97L40-54L88 0H20L8-50L6-90z" fill="#200c0e"/>
  <path d="M-17-96L-6-90L6-90L18-97L8-84L-7-84z" fill="#ffd27a"/>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M-4-88L-9-66L3-48L-6-26L4 0M6-86L17-58L13-40L30-16M-9-66L-27-42L-35-14" stroke="#ff5a1f" stroke-width="5" opacity=".55"/><path d="M-4-88L-9-66L3-48L-6-26L4 0M6-86L17-58L13-40L30-16M-9-66L-27-42L-35-14" stroke="#ffc35c" stroke-width="1.800"/></g>`;

/* Башня замка: x - середина, w - ширина, h - высота стены, r - высота шпиля */
const tower = (x, w, h, r) => `<path d="M${x - w / 2} 0V${-h}H${x + w / 2}V0z" fill="#2c2148"/><path d="M${x} 0V${-h}H${x + w / 2}V0z" fill="#150f26"/>
  <path d="M${x - w / 2 - 3} ${-h + 1}L${x} ${-h - r}L${x + w / 2 + 3} ${-h + 1}z" fill="#5d3f96"/><path d="M${x} ${-h - r}L${x + w / 2 + 3} ${-h + 1}H${x}z" fill="#2f1f55"/>
  <path d="M${x - 2} ${-h + 16}v-7q2-4 4 0v7z" fill="#ffd98a"/>`;

export const CASTLE = `<circle cy="-40" r="88" fill="url(#rd-moon)" opacity=".45"/>
  <path d="M-62 0L-44-13H46L64 0z" fill="#150f26"/><g transform="translate(0 -10)">${tower(-38, 14, 42, 24)}${tower(38, 14, 46, 26)}${tower(-18, 15, 62, 30)}${tower(20, 15, 58, 28)}
  <path d="M-46 0V-26h6v4h6v-4h6v4h6v-4h6v4h6v-4h6v4h6v-4h6v4h6v-4h6v4h6v-4h6v4h6v-4h6V0z" fill="#221939"/>${tower(0, 20, 78, 42)}
  <circle cy="-6" r="20" fill="url(#rd-lamp)" opacity=".7"/><path d="M-7 0V-10Q0-20 7-10V0z" fill="#ffcf7a"/></g>`;
