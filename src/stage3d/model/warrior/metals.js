/**
 * Материалы воина поверх общего набора: темная потертая сталь, матовый кант своего цвета, нить вышивки, мех.
 */
import { color } from '../../kit/math.js';
import { T } from '../../kit/three.js';
import { suit, wearable } from '../materials.js';

/* Качество -> сталь, кант, мех, шероховатость стали */
const METAL = [
  ['#66503f', '#3f2f25', '#4a3c30', 0.72],
  ['#70777c', '#5b6166', '#4a3c30', 0.56],
  ['#5f6b67', '#8b8450', '#4a3c30', 0.54],
  ['#58677b', '#8693a0', '#4a3c30', 0.52],
  ['#5d594f', '#94672a', '#655a48', 0.52],
  ['#4b4566', '#8f7bab', '#665c78', 0.5],
  ['#6b4a31', '#a87234', '#6a3d22', 0.5],
  ['#343236', '#855b34', '#1d1a1b', 0.48],
  ['#2f5759', '#76a69a', '#5c6b66', 0.47],
  ['#a39c8d', '#a4722a', '#877d66', 0.46],
  ['#766f8c', '#b07a90', '#776a80', 0.45],
];

const made = new WeakMap();

/* Набор вещи: у воина свои plate, trim, etch, а также thread (вышивка), pelt (мех),
   horn (рога), crystal и eye. Кожа, ткань и кольчуга мельче рисунком, чем в общем наборе */
export function armorSuit(q, u, accent) {
  const m = suit(q, u, accent);
  if (!made.has(m)) made.set(m, own(m, q, u, accent));
  return made.get(m);
}

function own(m, q, u, accent) {
  const [steel, rim, fur, rough] = METAL[q],
    eye = accent || m.tier.gem,
    /* Контровой свет слабее общего: иначе каждый край читается как светящийся */
    dim = { ...u, uR: { value: u.uR.value * 0.3 } },
    std = (kind, o, over) => wearable(new T.MeshStandardMaterial({ side: T.DoubleSide, ...o }), dim, kind, over);
  return {
    ...m,
    plate: std('plate', { color: steel, metalness: 0.92, roughness: rough }, { repeat: 2.1, slope: q ? 0.12 : 0.45, rough: 0.7, tone: 1.15, edge: 1.1 }),
    trim: std('plate', { color: rim, metalness: 0.95, roughness: q ? 0.42 : 0.7 }, { repeat: 1.9, slope: 0.12, rough: 0.5, tone: 1, edge: 1.4 }),
    etch: std('etch', { color: rim, metalness: 0.95, roughness: 0.5 }),
    thread: std('cloth', { color: color(rim).multiplyScalar(1.35), metalness: 0.35, roughness: 0.6 }, { repeat: 9, slope: 0.4 }),
    pelt: std('fur', { color: fur, metalness: 0, roughness: 0.95 }, { tone: 1.3 }),
    cloth: std('cloth', { color: m.cloth.color.clone().multiplyScalar(0.62), metalness: 0, roughness: 0.9 }, { repeat: 6, slope: 0.3, tone: 0.9 }),
    leather: std('leather', { color: m.leather.color, metalness: 0.05, roughness: 0.6 }, { repeat: 6.5, slope: 0.35 }),
    strap: std('leather', { color: m.strap.color, metalness: 0.05, roughness: 0.55 }, { repeat: 6.5, slope: 0.35 }),
    mail: std('mail', { color: m.mail.color.clone().multiplyScalar(0.6), metalness: 0.9, roughness: 0.46 }, { repeat: 3.6 }),
    horn: std('plate', { color: m.cloth.color.clone().multiplyScalar(1.15), metalness: 0.55, roughness: 0.45 }, { repeat: 3, slope: 0.12, tone: 1.2 }),
    crystal: std('smooth', { color: color(eye).lerp(color('#fff'), 0.2), metalness: 0.5, roughness: 0.16, emissive: eye, emissiveIntensity: 0.1 + m.tier.glow * 0.14 }),
    gem: std('smooth', { color: color(eye).multiplyScalar(0.5), metalness: 0.2, roughness: 0.12, emissive: eye, emissiveIntensity: 0.1 + m.tier.glow * 0.5 }),
    eye: std('smooth', { color: '#000', emissive: color(eye), emissiveIntensity: q ? 0.9 + m.tier.glow * 1.3 : 0.35 }),
  };
}
