/**
 * Тело Небесного Кита: лепка туши с пастью, борозды на горле, панцирь из плит на спине, узор созвездий на боках.
 */
import { blend, bone } from '../model/sculpt-forms.js';
import { egg, pair, slab } from '../beasts/pet-forms.js';
import { glow, mix, rgb, spots, step } from '../beasts/pet-mesh.js';
import { clay, tint } from './clay.js';
import { orb } from './details.js';
import { plate } from './plating.js';

export const SKY = { back: rgb('#101d3c'), side: rgb('#1d3a63'), belly: rgb('#93a3ad'), groove: rgb('#3b5068'), shell: rgb('#3d4658'), gold: rgb('#a47a35'), dark: rgb('#080d1c') };
export const STAR = '#58c8ff';

/* Ось тела: [y, z, радиус], от хвоста к голове */
export const AXIS = [[3.3, -3.35, 0.13], [3.0, -2.7, 0.23], [2.74, -1.9, 0.42], [2.56, -1.0, 0.68], [2.46, 0, 0.88], [2.46, 1.0, 0.84], [2.5, 1.6, 0.66]];

/* Верх: спина, сплюснутая голова с гребнем, основания плавников */
const TOP = [
  ...AXIS.slice(1).map((b, i) => bone([0, AXIS[i][0], AXIS[i][1]], [0, b[0], b[1]], AXIS[i][2], b[2], 0.3)),
  slab([0, 2.6, 1.0], [0, 2.46, 2.8], 0.7, 0.31, 0.2, 1.3),
  bone([0, 3.05, 1.5], [0, 2.7, 2.75], 0.13, 0.07, 0.16),
  egg([0, 3.24, 1.2], [0.16, 0.12, 0.26], 0.1),
  ...pair(s => [
    egg([s * 0.93, 2.68, 1.16], [0.13, 0.08, 0.28], 0.12),
    bone([s * 0.4, 2.0, 0.58], [s * 1.1, 2.12, 0.72], 0.42, 0.29, 0.3),
    bone([s * 1.1, 2.12, 0.72], [s * 1.6, 2.33, 0.75], 0.29, 0.1, 0.1),
    /* бугорки вдоль губы и на темени */
    ...[1.5, 1.8, 2.1, 2.4, 2.66].map((z, i) => egg([s * (0.8 - i * 0.12), 2.62 - i * 0.03, z], [0.055, 0.045, 0.055], 0.05)),
    ...[1.75, 2.1, 2.45].map((z, i) => egg([s * (0.42 - i * 0.08), 3.03 - i * 0.12, z], [0.05, 0.04, 0.05], 0.05)),
  ]),
].flat(Infinity);
/* Нижняя челюсть и мешок горла: шире верхней, поэтому губа выступает ступенькой */
const JAW = [slab([0, 2.12, 0.7], [0, 2.2, 2.62], 0.74, 0.36, 0.05, 1.42), egg([0, 2.0, 0.9], [1.05, 0.8, 1.5], 0.2, -0.06), egg([0, 2.1, -0.4], [0.82, 0.68, 1.4], 0.25, 0.12)];
const FORMS = [...JAW, ...TOP];
export const fBody = blend(FORMS);
const fTop = blend(TOP),
  fJaw = blend(JAW.slice(0, 2));

const STEP = 0.052;

/* Место, где лежит панцирь: спина от лба до хвоста */
export const shell = ([x, y, z]) => {
  const c = AXIS.reduce((a, b) => (Math.abs(b[1] - z) < Math.abs(a[1] - z) ? b : a)),
    high = (y - c[0]) / c[2];
  return z < 1.75 && z > -2.6 ? step(0.18, 0.3, high + 0.1 * Math.sin(z * 5) - Math.max(0, z - 1.0) * 0.4) : 0;
};
/* Насколько точка относится к челюсти: меньше 0 - верх, 0 - линия рта */
const lip = p => fTop(...p) - fJaw(...p);
/* Горло и живот светлые */
const under = (p, n) => (p[2] > 0.7 ? step(-0.02, 0.05, lip(p)) * step(2.35, 1.75, p[1] - p[2] * 0.12) : step(0.0, 0.7, -n[1]) * step(2.6, 2.2, p[1] - Math.max(0, -p[2]) * 0.35));

/* Борозды вдоль горла и живота: глубина в точке */
const pleat = ([x, y, z]) => (y < 2.1 && z > -0.9 && z < 2.95 ? Math.sin(Math.atan2(x, 2.5 - y) * 22) * step(2.1, 1.9, y) * step(-0.9, 0.0, z) * step(2.95, 2.4, z) : 0);

export async function whaleBody(rest) {
  const geo = await clay(FORMS, [-1.85, 1.0, -3.6, 1.85, 3.55, 3.3], STEP);
  await rest();
  const pos = geo.attributes.position.array,
    nor = geo.attributes.normal.array,
    folds = new Float32Array(pos.length / 3);
  for (let i = 0; i < pos.length; i += 3) {
    const k = (folds[i / 3] = pleat([pos[i], pos[i + 1], pos[i + 2]]));
    for (let q = 0; q < 3; q++) pos[i + q] += nor[i + q] * k * 0.03;
  }
  const { gap, tone } = await plate(geo, { size: () => 0.42, h: STEP, depth: 0.05, flat: 0.6, keep: shell, seed: 8 }, rest);
  await rest();
  const skin = await tint(
    geo,
    (p, n, i) => {
      const [x, y, z] = p,
        on = shell(p),
        noise = spots(x * 0.9, y * 0.9, z * 0.9) * 0.3;
      if (on >= 0.5) return gap[i] ? glow(STAR, 1.5) : mix(mix(SKY.shell, SKY.back, tone[i] * 0.75), SKY.gold, tone[i] > 0.86 ? 0.75 : 0);
      let c = mix(SKY.side, SKY.back, step(-0.2, 0.7, n[1] + noise));
      c = mix(c, SKY.belly, under(p, n) * 0.9);
      /* дно борозд темное, пятна старых шрамов светлые */
      c = mix(c, SKY.groove, step(0.1, -0.7, folds[i]) * under(p, n) * 0.85);
      if (z > 0.95) c = mix(c, SKY.dark, (1 - step(0, 0.085, Math.abs(lip(p)))) * step(0.95, 1.3, z) * (0.85 - 0.5 * step(2.3, 2.9, z)));
      /* редкие светлые крапины на голове */
      return mix(c, SKY.belly, step(0.55, 0.75, spots(x * 3.1, y * 3.1, z * 2.3)) * 0.3);
    },
    (p, n, i) => (shell(p) >= 0.5 ? (tone[i] > 0.86 ? [0.38, 0.75, 0.5, 1] : [0.6, 0.15, 0.9, 1]) : [0.46, 0, 0.08, 2]),
    fBody,
    rest,
    [0.1, 0.3, 0.7],
  );
  return [skin, pair(s => orb(fBody, [s * 0.5, 2.52, 1.24], [s, 0, 0.1], [s * 0.94, 0.02, 0.34], 0.085, glow('#4fc4ff', 1.9), SKY.back))];
}
