/**
 * Голова гидры: змеиный череп с широкой пастью, ядовитые клыки, раздвоенный язык и перепончатые плавники за щеками.
 * Местные координаты: начало у затылка, нос к +z. Одна голова ставится на все шеи.
 */
import { blend, bone, carve } from '../model/sculpt-forms.js';
import { egg, pair, slab } from '../beasts/pet-forms.js';
import { glow, mix, rgb, step } from '../beasts/pet-mesh.js';
import { clay, tint } from './clay.js';
import { claw, gaze, horn } from './details.js';
import { sail } from './webs.js';

export const SEA = { hide: rgb('#123f3a'), deep: rgb('#051517'), moss: rgb('#3c6430'), pale: rgb('#6c7648'), fin: rgb('#0f6a62'), edge: rgb('#7fb23a'), spine: rgb('#1c2420'), tip: rgb('#a9b48a') };
const FLESH = rgb('#3a0f24'),
  IVORY = rgb('#c9c7a0');

const HINGE = [0, -0.07, 0.0],
  CHIN = [0, -0.5, 0.52];

const FORMS = [
  egg([0, 0.03, -0.02], [0.24, 0.155, 0.3], 0.08),
  slab([0, 0.04, 0.12], [0, 0.03, 0.66], 0.155, 0.085, 0.09, 1.35),
  bone([0, 0.13, 0.05], [0, 0.1, 0.5], 0.05, 0.03, 0.05),
  ...pair(s => [
    egg([s * 0.18, -0.02, -0.1], [0.12, 0.12, 0.19], 0.07),
    bone([s * 0.1, 0.13, 0.36], [s * 0.21, 0.16, 0.0], 0.034, 0.055, 0.03),
    bone([s * 0.17, -0.02, 0.1], [s * 0.1, -0.02, 0.6], 0.045, 0.03, 0.04),
    egg([s * 0.055, 0.1, 0.66], [0.04, 0.035, 0.05], 0.03),
    carve(egg([s * 0.06, 0.105, 0.705], [0.016, 0.016, 0.026], 0.015)),
    carve(egg([s * 0.2, 0.075, 0.17], [0.045, 0.04, 0.07], 0.025)),
  ]),
  slab(HINGE, CHIN, 0.075, 0.048, 0.025, 1.75),
];
const fHead = blend(FORMS);

const jaw = ([, y, z]) => {
  const t = (z - HINGE[2]) / (CHIN[2] - HINGE[2]);
  return [t, y - (HINGE[1] + (CHIN[1] - HINGE[1]) * t)];
};

function face(p, [, ny]) {
  const [x, y, z] = p,
    a = Math.abs(x),
    [t, h] = jaw(p),
    low = t > 0.1 && h < 0.13;
  if (z > 0.04 && a < 0.17 - z * 0.08 && ((low && ny > 0.3 && h > 0) || (!low && ny < -0.4 && y < 0.02))) return z < 0.34 ? glow('#6dff2a', 1.8 * step(0.36, 0.06, z) + 0.01) : FLESH;
  let c = mix(SEA.hide, SEA.deep, step(0.1, 0.9, ny) * 0.65);
  c = mix(c, SEA.moss, step(0.3, 0.75, z) * 0.45);
  c = mix(c, SEA.deep, (1 - step(0.05, 0.1, Math.hypot(y - 0.075, (z - 0.17) * 0.6))) * step(0.1, 0.15, a));
  /* светлая кромка губ */
  c = mix(c, SEA.pale, (1 - step(0.02, 0.05, Math.abs(y + 0.045))) * step(0.1, 0.2, z) * 0.6);
  return low ? mix(c, SEA.pale, step(0.2, -0.5, ny) * 0.85) : c;
}

const teeth = () =>
  pair(s => [
    ...Array.from({ length: 9 }, (_, i) => {
      const z = 0.16 + i * 0.056,
        l = [0.04, 0.045, 0.05, 0.045, 0.05, 0.06, 0.23, 0.07, 0.06][i];
      return claw([s * (0.185 - (z - 0.1) * 0.145), -0.055 - (z < 0.4 ? 0.01 : -0.01), z], [s * 0.08, -1, 0.02], l, 0.008 + l * 0.09, [0, 0, -0.35], IVORY, IVORY);
    }),
    ...Array.from({ length: 7 }, (_, i) => {
      const t = 0.32 + i * 0.105,
        l = [0.04, 0.045, 0.05, 0.05, 0.06, 0.13, 0.06][i];
      return claw([s * (0.125 - t * 0.055), HINGE[1] + (CHIN[1] - HINGE[1]) * t + 0.045, HINGE[2] + (CHIN[2] - HINGE[2]) * t + 0.03], [s * 0.1, 0.8, 0.7], l, 0.008 + l * 0.1, [0, 0, -0.25], IVORY, IVORY);
    }),
  ]);

const tongue = () => {
  const o = { rings: 0, from: FLESH, to: rgb('#a01c3c'), skin: [0.3, 0, 0, 2], n: 12 };
  return pair(s => horn([[0, -0.12, 0.1], [0, -0.2, 0.42], [s * 0.02, -0.2, 0.68], [s * 0.09, -0.12, 0.9]], 0.032, o));
};

/* Веер шипов с перепонкой за щекой и гребень на затылке */
const fins = () => {
  const o = { sag: 0.34, from: SEA.spine, to: SEA.tip },
    shade = (u, v) => mix(mix(SEA.deep, SEA.fin, 0.25 + u * 0.75), SEA.edge, step(0.72, 1, u) * 0.75);
  return [
    ...pair(s => sail([[0.95, 0.75, 0.62], [0.42, 1, 0.72], [-0.12, 1, 0.68], [-0.6, 0.8, 0.52]].map(([up, out, l]) => [[s * 0.2, 0.02 + up * 0.07, -0.13], [s * (0.2 + out * l * 0.55), 0.02 + up * l * 0.55, -0.22], [s * (0.2 + out * l * 0.95), 0.02 + up * l * 0.95, -0.42 - l * 0.25]]), 0.026, shade, o)),
    ...sail(Array.from({ length: 5 }, (_, i) => [[0, 0.13 - i * 0.02, 0.28 - i * 0.13], [0, 0.24 + i * 0.045, 0.16 - i * 0.17], [0, 0.3 + i * 0.07, -0.02 - i * 0.22]]), 0.018, shade, o),
    ...pair(s => horn([[s * 0.16, 0.13, -0.08], [s * 0.24, 0.25, -0.3], [s * 0.26, 0.28, -0.56], [s * 0.2, 0.38, -0.78]], 0.05, { rings: 8, from: SEA.spine, to: SEA.tip })),
  ];
};

export async function hydraHead(rest) {
  const geo = await clay(FORMS, [-0.34, -0.6, -0.36, 0.34, 0.26, 0.78], 0.031),
    skull = await tint(geo, face, [0.4, 0.04, 0.7, 0], fHead, rest, [0.04, 0.1]);
  return [skull, teeth(), tongue(), fins(), pair(s => gaze(fHead, [s * 0.1, 0.07, 0.16], [s * 0.93, 0.05, 0.24], [s * 0.8, 0, 0.6], 0.052, glow('#c8ff2e', 2.6), SEA.deep))];
}
