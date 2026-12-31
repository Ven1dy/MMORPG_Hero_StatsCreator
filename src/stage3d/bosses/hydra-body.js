/**
 * Тело гидры: пять шей из общей груди, тяжелые лапы с перепонками, хвост дугой из воды, парус вдоль спины.
 */
import { blend, bone, chain } from '../model/sculpt-forms.js';
import { egg, pair } from '../beasts/pet-forms.js';
import { mix, spots, step } from '../beasts/pet-mesh.js';
import { clay, cover, tint } from './clay.js';
import { bands, claw, surface, unit, walk } from './details.js';
import { SEA } from './hydra-head.js';
import { sail } from './webs.js';

/* Шеи: точки [x, y, z, радиус] от груди к голове; turn - поворот головы, size - ее размер */
export const NECKS = [
  { p: [[0, 1.75, 0.25, 0.44], [0.05, 2.5, 0.02, 0.33], [0.05, 3.25, 0.12, 0.26], [-0.02, 3.92, 0.55, 0.215], [-0.05, 4.05, 1.05, 0.19]], turn: [0.12, -0.12, 0], size: 1.12 },
  { p: [[-0.3, 1.7, 0.2, 0.4], [-0.95, 2.3, -0.12, 0.3], [-1.5, 2.95, -0.05, 0.24], [-1.72, 3.5, 0.4, 0.2], [-1.65, 3.5, 0.9, 0.175]], turn: [0.1, -0.4, 0.1], size: 1 },
  { p: [[0.3, 1.7, 0.2, 0.4], [0.98, 2.2, -0.2, 0.3], [1.6, 2.8, -0.3, 0.24], [1.95, 3.35, 0.05, 0.2], [1.95, 3.42, 0.55, 0.175]], turn: [0.05, 0.42, -0.1], size: 0.98 },
  { p: [[-0.45, 1.4, 0.5, 0.38], [-1.2, 1.5, 0.45, 0.28], [-1.95, 1.8, 0.35, 0.22], [-2.45, 2.2, 0.7, 0.185], [-2.4, 2.15, 1.2, 0.165]], turn: [0.28, -0.55, 0.12], size: 0.92 },
  { p: [[0.45, 1.4, 0.5, 0.38], [1.25, 1.42, 0.6, 0.28], [1.95, 1.62, 0.6, 0.22], [2.4, 2.0, 0.95, 0.185], [2.25, 2.0, 1.45, 0.165]], turn: [0.2, 0.3, -0.12], size: 0.9 },
];
const TAIL = [[0, 0.95, -0.7, 0.62], [-0.35, 0.62, -1.5, 0.48], [-1.2, 0.4, -1.95, 0.36], [-2.15, 0.28, -1.6, 0.27], [-2.75, 0.28, -0.75, 0.2], [-2.8, 0.5, 0.1, 0.13], [-2.6, 1.0, 0.55, 0.07], [-2.65, 1.45, 0.6, 0.03]];

const LEGS = [
  ...[1, -1].map(s => ({ s, p: [[s * 0.7, 1.15, 0.65], [s * 1.15, 0.82, 0.55], [s * 1.02, 0.4, 1.05], [s * 1.08, 0.1, 1.25]], r: [0.4, 0.27, 0.17, 0.17], yaw: s * 0.25 })),
  ...[1, -1].map(s => ({ s, p: [[s * 0.6, 0.95, -0.7], [s * 1.15, 0.8, -0.35], [s * 1.1, 0.38, -0.95], [s * 1.2, 0.1, -0.65]], r: [0.42, 0.29, 0.16, 0.16], yaw: s * 0.5 })),
];
const toe = ({ p, yaw }, a, l) => [p[3][0] + Math.sin(yaw + a) * l, 0.07, p[3][2] + Math.cos(yaw + a) * l];
const TOES = [-0.6, -0.05, 0.5];

const FORMS = [
  egg([0, 1.15, 0.1], [0.82, 0.78, 0.95], 0.2, 0.2),
  egg([0, 1.45, 0.35], [0.75, 0.6, 0.6], 0.2),
  egg([0, 1.0, -0.6], [0.7, 0.62, 0.7], 0.2),
  NECKS.map(n => chain(n.p, 0.13)),
  chain(TAIL, 0.14),
  LEGS.map(l => [chain(l.p.map((q, i) => [...q, l.r[i]]), 0.1), TOES.map(a => bone(l.p[3], toe(l, a, 0.36), 0.1, 0.06, 0.05))]),
].flat(Infinity);
const fBody = blend(FORMS);

/* Отрезки шей: начало, направление, квадрат длины */
const PARTS = NECKS.map(({ p }) =>
  p.slice(1).map((b, i) => {
    const d = [0, 1, 2].map(k => b[k] - p[i][k]);
    return { a: p[i], d, l: d[0] ** 2 + d[1] ** 2 + d[2] ** 2 };
  }),
);

/* Ближайшая шея: [номер, место вдоль шеи от 0 до 1, направление к голове]. Далеко от шей - null */
export function nearNeck([x, y, z]) {
  let neck = -1,
    along = 0,
    part = null,
    far = 0.75 ** 2;
  for (let n = 0; n < PARTS.length; n++)
    for (let i = 0; i < PARTS[n].length; i++) {
      const { a, d, l } = PARTS[n][i],
        [u, v, w] = [x - a[0], y - a[1], z - a[2]],
        t = Math.max(0, Math.min(1, (u * d[0] + v * d[1] + w * d[2]) / l)),
        e = (u - d[0] * t) ** 2 + (v - d[1] * t) ** 2 + (w - d[2] * t) ** 2;
      if (e < far) ((far = e), (neck = n), (along = (i + t) / PARTS[n].length), (part = d));
    }
  return part && [neck, along, part];
}

/* Передняя сторона шей и груди светлая */
const pale = ([x, y, z], [, ny, nz]) => step(0.3, 0.8, nz * 0.9 - ny * 0.45) * (y > 0.7 && z > 0 ? 1 : 0) * (y < 1.95 ? step(0.62, 0.42, Math.abs(x)) : 1);
function coat(p, n) {
  const [x, y, z] = p,
    noise = spots(x * 0.8, y * 0.8, z * 0.8) * 0.3 + spots(x * 2.3, y * 2.3, z * 2.3) * 0.15;
  let c = mix(SEA.hide, SEA.deep, step(-0.1, 0.9, n[1] * 0.6 - n[2] * 0.5 + noise) * 0.8);
  c = mix(c, SEA.moss, step(0.05, 0.4, noise) * 0.6 + step(0.5, 0.1, y) * 0.35);
  return mix(c, SEA.pale, pale(p, n) * 0.5);
}

/* Парус вдоль линии: шипы растут от поверхности в сторону up(t) */
function crest(line, n, up, size) {
  const rays = walk(line, n, (p, d, t) => {
    const u = unit(up(t)),
      a = surface(fBody, p, u),
      l = size(t);
    return [a.map((v, i) => v - u[i] * 0.03), a.map((v, i) => v + (u[i] * 0.55 - d[i] * 0.12) * l), a.map((v, i) => v + (u[i] - d[i] * 0.42) * l)];
  });
  return sail(rays, 0.024, (u, v) => mix(mix(SEA.deep, SEA.fin, 0.2 + u * 0.8), SEA.edge, step(0.7, 1, u) * 0.7), { from: SEA.spine, to: SEA.tip, n: 4, m: 4 });
}

export async function hydraBody(rest) {
  const skin = await tint(await clay(FORMS, [-3.0, -0.12, -2.4, 2.75, 4.35, 1.75], 0.05), coat, [0.5, 0.05, 0.8, 0], fBody, rest),
    scales = await cover(
      skin,
      {
        len: (p, n) => (pale(p, n) > 0.75 || p[1] < 0.22 ? 0 : p[1] > 1.9 || Math.abs(p[0]) > 1.4 ? 0.115 : 0.17),
        flow: p => {
          const k = nearNeck(p);
          return k ? k[2].map(v => -v * 1.6) : [p[0] * 0.3, -0.5, -0.8];
        },
        gap: 0.94,
        lift: 0.08,
        wide: 0.52,
        bulge: 0.06,
        blunt: 1,
        wild: 0.1,
        root: 0.5,
        tip: 1.45,
      },
      rest,
    );
  await rest();
  const parts = [skin, scales];
  for (const { p, turn } of NECKS) {
    const line = p.map(q => q.slice(0, 3)),
      face = t => unit([Math.sin(turn[1]) * 0.8, -0.55 * t - 0.1, 1]);
    parts.push(bands(fBody, [line[0].map((v, i) => v + (line[1][i] - v) * 0.7), ...line.slice(1)], 14, face, () => 0.8, (_, t) => mix(SEA.pale, SEA.moss, 0.25 + 0.25 * Math.sin(t * 50) ** 2), [0.36, 0.04, 0.45, 1], 0.03));
    await rest();
    parts.push(crest(line.slice(1), 9, t => [-Math.sin(turn[1]) * 0.5, 0.35 + t * 0.7, -1 + t * 0.3], t => 0.32 - 0.1 * t));
    await rest();
  }
  /* широкие щитки на груди */
  parts.push(bands(fBody, [[0, 2.05, 0.35], [0, 1.6, 0.35], [0, 0.95, 0.3]], 7, t => unit([0, -0.35 * t, 1]), t => 0.62 + 0.1 * Math.sin(t * 3.1), (_, t) => mix(SEA.pale, SEA.moss, 0.3 + 0.2 * t), [0.36, 0.04, 0.45, 1], 0.05));
  parts.push(
    crest([[0, 1.6, -0.1], [0, 1.2, -0.7], ...TAIL.slice(1, 7).map(q => q.slice(0, 3))], 22, () => [0, 1, 0], t => 0.16 + 0.5 * Math.sin(Math.min(1, t * 1.1 + 0.12) * 3.14)),
    LEGS.map(l => [
      TOES.map(a => claw(toe(l, a, 0.36), [Math.sin(l.yaw + a), -0.1, Math.cos(l.yaw + a)], 0.2, 0.045, [0, -0.35, 0], SEA.spine, SEA.tip)),
      /* перепонка между пальцами */
      sail(TOES.map(a => [toe(l, a, 0.05), toe(l, a, 0.22), toe(l, a, 0.42)]), 0.02, () => SEA.fin, { sag: 0.25, n: 3, m: 4 }),
    ]),
    pair(s => claw([s * 1.3, 0.85, 0.4], [s * 0.6, 0.4, -0.8], 0.34, 0.06, [0, 0.25, 0], SEA.spine, SEA.tip)),
  );
  return parts;
}
