/**
 * Ястреб: лепка тела, головы и камня, окрас и мелкое перо. Крылья собирает pet-hawk-wing.js.
 */
import { T } from '../kit/three.js';
import { blend, blob, bone } from '../model/sculpt-forms.js';
import { sculpt } from '../model/sculpt.js';
import { egg, pair } from './pet-forms.js';
import { strands } from './pet-fur.js';
import { eye } from './pet-head.js';
import { FUR, aim, facet, glow, mix, paint, put, raw, rgb, spots, step } from './pet-mesh.js';
import { barred, fan } from './pet-quill.js';

export const HEAD = [0, 0.94, 0.09];

export const BACK = rgb('#4b3527');
export const DARK = rgb('#231811');
export const CREAM = rgb('#cdbb9a');
export const RUST = rgb('#8a4a24');
const YELLOW = rgb('#d79a1e'),
  HORN = rgb('#23232a'),
  STONE = rgb('#5d6166'),
  MOSS = rgb('#48552b');

const fBody = blend([
  bone([0, 0.54, -0.05], [0, 0.78, 0.05], 0.115, 0.115, 0.06),
  egg([0, 0.71, 0.07], [0.128, 0.16, 0.11], 0.06, 0.2),
  bone([0, 0.8, 0.05], [0, 0.94, 0.08], 0.1, 0.075, 0.06),
  bone([0, 0.52, -0.08], [0, 0.42, -0.17], 0.085, 0.045, 0.06),
  ...pair(s => egg([s * 0.075, 0.51, 0.03], [0.062, 0.12, 0.07], 0.03, 0.1)),
]);
const fHead = blend([
  egg([0, 0.025, 0.01], [0.077, 0.073, 0.09], 0.03),
  egg([0, 0.008, 0.07], [0.045, 0.045, 0.05], 0.03),
  ...pair(s => blob([s * 0.046, 0.05, 0.062], [0.03, 0.013, 0.04], 0.018, s * 0.5)),
]);

const coat = ([x, y, z], [, , nz]) => {
  const front = step(-0.15, 0.35, nz + z * 1.5 + spots(x * 3, y * 3, z * 3) * 0.12),
    streak = Math.sin(x * 157 + y * 391 + z * 71) > 0.1 ? 1 - step(0.76, 0.88, y) : 0;
  return mix(BACK, mix(CREAM, RUST, streak * 0.7 + step(0.62, 0.5, y) * 0.25), front);
};
const face = ([x, y, z]) => {
  const a = Math.abs(x),
    brow = step(0.024, 0.04, y - a * 0.12),
    line = 1 - step(0.012, 0.024, Math.hypot(y - 0.012 + (0.05 - z) * 0.35, Math.max(0, z - 0.075)));
  return mix(mix(CREAM, BACK, brow), DARK, Math.max(line * step(0.03, 0.045, a), brow * 0.45));
};

/* Крючковатый клюв: сечения вдоль дуги, верх нависает над низом */
function beak() {
  const line = [[0.012, 0.095, 0.034], [0.012, 0.125, 0.029], [0.002, 0.15, 0.021], [-0.02, 0.165, 0.012], [-0.045, 0.163, 0.002]],
    pos = [],
    ix = [];
  line.forEach(([y, z, r], i) => {
    for (let j = 0; j < 8; j++) {
      const a = (j / 8) * Math.PI * 2;
      pos.push(Math.cos(a) * r * 0.72, y + Math.sin(a) * r * (i > 2 ? 0.7 : 1), z + Math.sin(a) * r * (i / 4) * 0.9);
      if (i < 4) ix.push(i * 8 + j, i * 8 + 8 + j, i * 8 + ((j + 1) % 8), i * 8 + ((j + 1) % 8), i * 8 + 8 + j, i * 8 + 8 + ((j + 1) % 8));
    }
  });
  const jaw = put(new T.ConeGeometry(0.02, 0.055, 6), [0, -0.012, 0.115], [Math.PI / 2 + 0.25, 0, 0]);
  return [paint(raw(pos, ix), ([, , z]) => mix(YELLOW, HORN, step(0.112, 0.128, z)), [0.3, 0, 0, 0]), paint(jaw, HORN, [0.35, 0, 0, 0])];
}

/* Лапа с когтями держится за камень */
const talon = s => {
  const x = s * 0.075,
    toe = (dx, dz, L) => {
      const g = put(new T.CapsuleGeometry(0.0145, L, 2, 6), [x + dx * 0.6, 0.345, 0.045 + dz * 0.6], [Math.PI / 2, 0, 0]),
        c = new T.ConeGeometry(0.0105, 0.05, 5, 1, true);
      g.translate(-x - dx * 0.6, -0.345, -0.045 - dz * 0.6);
      g.rotateY(Math.atan2(dx, dz));
      g.translate(x + dx * 0.6, 0.345, 0.045 + dz * 0.6);
      c.rotateX(Math.PI / 2);
      return [paint(g, YELLOW, [0.5, 0, -1, 0]), paint(aim(c, [x + dx * 1.35, 0.335, 0.045 + dz * 1.35], [dx, -0.075, dz]), HORN, [0.25, 0, 0, 0])];
    };
  return [
    paint(put(new T.CylinderGeometry(0.02, 0.017, 0.1, 7), [x, 0.39, 0.04]), YELLOW, [0.5, 0, -1, 0]),
    [[-0.035, 0.05, 0.045], [0, 0.065, 0.055], [0.035, 0.05, 0.045], [0, -0.05, 0.03]].map(q => toe(...q)),
  ];
};

/* Валун: сколы гранями, мох сверху */
function boulder() {
  const f = blend([egg([0, 0.15, 0.03], [0.225, 0.19, 0.18], 0.03), egg([0.09, 0.07, -0.05], [0.16, 0.13, 0.15], 0.03, 0.3), egg([-0.1, 0.05, 0.06], [0.14, 0.12, 0.13], 0.03, -0.3), egg([0.05, 0.03, 0.13], [0.13, 0.08, 0.1], 0.02)]),
    g = sculpt(f, [-0.32, -0.03, -0.28, 0.33, 0.38, 0.31], 0.056),
    p = g.attributes.position;
  /* Сдвиг вершин вразнобой: сколы вместо гладкой гальки */
  for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + Math.sin(i * 7.3) * 0.012, Math.max(0, p.getY(i)) + Math.sin(i * 3.7) * (p.getY(i) > 0.3 ? 0.003 : 0.012), p.getZ(i) + Math.sin(i * 5.1) * 0.012);
  return paint(facet(g), ([x, y, z], [, ny]) => mix(STONE.map(v => v * (0.75 + spots(x * 3, y * 3, z * 3) * 0.25)), MOSS, step(0.1, 0.7, ny + spots(x * 4, 0, z * 4) * 0.4) * step(0.12, 0.3, y) * 0.75), [0.92, 0, -1.4, 0]);
}

let saved;
/* Между частями шкуры - yield: постройку можно растянуть на несколько кадров */
export function* hawkCoat() {
  if (saved) return saved;
  const skin = paint(sculpt(fBody, [-0.2, 0.34, -0.26, 0.2, 1.04, 0.24], 0.032), coat, [0.8, 0, 0.7, 1], fBody);
  yield;
  const small = strands(skin, {
      len: ([x, y, z]) => (Math.abs(y - 0.855) < 0.02 || y < 0.41 ? 0 : 0.062 + step(0.75, 0.55, y) * 0.022),
      flow: ([x, y, z]) => [x * 0.6, -1, z < 0 ? -0.35 : 0.05],
      gap: 0.5,
      lift: 0.14,
      wide: 0.36,
      blunt: 1,
      wild: 0.15,
      root: 0.6,
    });
  yield;
  const skull = paint(sculpt(fHead, [-0.11, -0.08, -0.11, 0.11, 0.13, 0.15], 0.0155), face, FUR, fHead),
    crown = strands(skull, { len: ([, , z]) => (z > 0.06 ? 0 : 0.036), flow: ([x]) => [x * 3, -0.25, -1], gap: 0.45, lift: 0.16, wide: 0.32, blunt: 1, seed: 4 }),
    tail = fan(7, { at: [-0.05, 0.46, -0.16], dir: [-0.34, -1, -0.55], L: 0.36, w: 0.036 }, { at: [0.05, 0.46, -0.16], dir: [0.34, -1, -0.55], L: 0.36, w: 0.036 }, [0, 0.4, -0.9], barred(RUST, DARK, CREAM, 3), { bend: -0.05 }),
    eyes = k => pair(s => eye(fHead, [s * 0.3, 0.022, 0.14], [-s * 0.94, 0, -0.34], 0.0185, k.g > 2 ? glow(k.c, 3) : glow('#e8a010', 0.7), [s * 0.72, 0, 0.7], { c: DARK, low: 0.95, tilt: 0.5 }, 0.5));
  yield;
  return (saved = { body: [skin, tail, pair(talon), boulder()], hair: small, head: [skull, crown, beak()], eyes, fBody, fHead });
}
