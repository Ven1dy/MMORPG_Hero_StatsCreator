/**
 * Реликвия: кубок с жидкостью, камнями и ручками.
 */
import { glowing, metal } from '../kit/materials.js';
import { T, TAU, addMesh, shardGeometry, vec3 } from './parts.js';
import { jewel } from './relic-gems.js';
import { clamp, ease, enamel, fuse, hoop, shaded, sheet, sweep, turned } from './relic-parts.js';

const FOOT = [[0.6, -1], [0.63, -0.96], [0.6, -0.9], [0.5, -0.86], [0.46, -0.8], [0.3, -0.7], [0.15, -0.55], [0.1, -0.4]];
const STEM = [[0.1, -0.4], [0.11, -0.34], [0.2, -0.27], [0.23, -0.2], [0.2, -0.13], [0.11, -0.06], [0.12, 0]];
const BOWL = [[0.12, 0], [0.3, 0.06], [0.46, 0.18], [0.55, 0.36], [0.585, 0.56], [0.59, 0.78], [0.625, 0.93], [0.625, 0.97], [0.59, 0.985]];
const INSIDE = [[0.59, 0.985], [0.56, 0.96], [0.54, 0.86], [0.53, 0.7]];

/* Выпуклые дольки: n штук по кругу, между ними узкие борозды */
const lobes = (a, n, deep) => -deep * (1 - Math.abs(Math.sin((a * n) / 2)) ** 0.5);

export function relicChalice(g, k) {
  const body = shaded(k, k.q ? k.trim : k.steel),
    n = 6 + k.g * 2,
    bent = a => (k.g ? 0 : 0.012 * Math.sin(a * 3 + 1) + 0.01 * Math.sin(a * 7));
  fuse(g, to => {
    const tilt = new T.Group();
    tilt.rotation.x = 0.17;
    to.add(tilt);
    // ножка с дольками, яблоко и чаша
    addMesh(turned(FOOT, (a, y) => (k.g ? lobes(a, n, 0.075 * ease(-0.93, -0.8, y) * ease(-0.42, -0.7, y)) : bent(a)), 72, 16), body, tilt);
    addMesh(turned(STEM, (a, y) => (k.g ? lobes(a, 8, 0.05 * ease(-0.33, -0.27, y) * ease(-0.08, -0.14, y)) : 0), 40, 14), k.g > 2 ? shaded(k, k.dark) : body, tilt);
    addMesh(
      turned(
        BOWL,
        (a, y) => {
          if (!k.g) return bent(a) * ease(0, 0.4, y) - 0.02 * ease(0.05, 0, Math.abs(y - 0.7));
          // листья у дна заострены кверху, выше гравированный пояс
          const top = 0.42 - 0.17 * Math.abs(Math.sin((a * n) / 2)) ** 1.4 * -1,
            leaf = ease(top, top - 0.05, y);
          return lobes(a, n, 0.075) * leaf * ease(0, 0.12, y) - 0.022 * (1 - leaf) * ease(0.86, 0.82, y);
        },
        96,
        26,
      ),
      body,
      tilt,
    );
    addMesh(turned(INSIDE, undefined, 40, 4), k.edge, tilt);
    hoop(tilt, k.edge, 0.612, 0.965, 0.028);
    if (k.g) for (const [r, y, w] of [[0.115, -0.38, 0.03], [0.125, -0.03, 0.03], [0.625, -0.955, 0.02]]) hoop(tilt, k.edge, r, y, w);
    // эмалевый пояс под камнями
    if (k.g) {
      const belt = turned([[0.566, 0.5], [0.588, 0.53], [0.594, 0.65], [0.592, 0.77], [0.576, 0.8]], (a, y) => -0.022 * ease(0.16, 0.02, Math.abs(Math.sin(a * 8) * 0.5 - (y - 0.65) * 6)), 96, 6);
      addMesh(belt, enamel(k, 0.3), tilt);
      for (const y of [0.49, 0.81]) hoop(tilt, k.edge, y > 0.6 ? 0.588 : 0.572, y, 0.018);
    }
    drink(tilt, k);
    stones(tilt, k);
    if (k.g > 1) for (const s of [1, -1]) handle(tilt, k, s);
    if (k.g > 2) claws(tilt, k);
  });
}

/* Жидкость почти до края: круги на поверхности и светлая середина */
function drink(to, k) {
  const wave = (r, a) => 0.905 + 0.012 * Math.sin(r * 26 - 1) * (1 - r) + 0.01 * Math.sin(a * 3 + r * 5) * r,
    m = k.g ? enamel(k, 1, { metalness: 0.05, roughness: 0.08, emissiveIntensity: 0.35 + k.glow * 0.2 }) : metal('#5a0f1c', 0.1, 0.12, { vertexColors: true });
  addMesh(sheet((r, v) => [-Math.sin(v * TAU) * r * 0.555, wave(r, v * TAU), Math.cos(v * TAU) * r * 0.555, clamp(1.35 - r * 0.8)], 10, 36, true), m, to);
}

/* Камни по поясу чаши и на яблоке */
function stones(to, k) {
  if (!k.q) return;
  const n = k.g ? 8 : 4;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU,
      big = i % 2 === 0;
    jewel(to, k, big ? 0.095 + k.g * 0.008 : 0.05, [Math.sin(a) * 0.585, 0.645, Math.cos(a) * 0.585], a, { sy: big ? 1.25 : 1 });
  }
  if (k.g) for (let i = 0; i < 6; i++) jewel(to, k, 0.05, [Math.sin((i * TAU) / 6) * 0.225, -0.2, Math.cos((i * TAU) / 6) * 0.225], (i * TAU) / 6);
  if (k.g > 1) for (let i = 0; i < 6; i++) jewel(to, k, 0.06, [Math.sin((i * TAU) / 6) * 0.44, -0.79, Math.cos((i * TAU) / 6) * 0.44], (i * TAU) / 6, { lean: -0.9 });
}

/* Ручка: завиток, на нем лист, а на высоких ступенях перья крыла */
function handle(to, k, s) {
  const side = vec3(0, 0, 1),
    line = (pts, a, b, n = 9) => {
      const c = new T.CatmullRomCurve3(pts.map(([x, y]) => vec3(x * s, y, 0)));
      addMesh(sweep(t => c.getPoint(t), t => [b(t), a(t)], () => side, n, 7), k.trim, to);
    },
    leaf = (pts, w) => line(pts, t => w * Math.sin(Math.PI * (0.25 + t * 0.75)) + 0.003, t => 0.036 * (1 - t) + 0.003);
  line([[0.55, 0.76], [0.74, 0.88], [0.9, 0.72], [0.82, 0.38], [0.58, 0.15], [0.43, 0.2], [0.49, 0.3]], t => 0.07 * (1 - t * 0.5), t => 0.05 * (1 - t * 0.45), 28);
  if (k.g < 3) leaf([[0.78, 0.84], [0.95, 0.92], [1.0, 1.08]], 0.07);
  else for (let i = 0; i < k.g; i++) leaf([[0.84 - i * 0.02, 0.8 - i * 0.14], [1.02, 0.92 - i * 0.17], [1.14 - i * 0.04, 1.2 - i * 0.24]], 0.085);
}

/* Кристаллы вокруг ножки и светящийся обод */
function claws(to, k) {
  for (let i = 0; i < 6; i++) {
    const a = ((i + 0.5) / 6) * TAU,
      x = addMesh(shardGeometry(0.055, 0.34, 5), k.gem, to, [Math.sin(a) * 0.2, -0.66, Math.cos(a) * 0.2]);
    x.rotation.set(0.35, a, 0, 'YXZ');
  }
  hoop(to, glowing(k.c, 1 + k.glow * 0.2), 0.545, -0.865, 0.016);
}
