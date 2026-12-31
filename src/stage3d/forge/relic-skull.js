/**
 * Реликвия: череп. Кость слеплена одним телом, зубы и венец отдельно.
 */
import { glowing, metal } from '../kit/materials.js';
import { color } from '../kit/math.js';
import { grit } from '../kit/textures.js';
import { blend, blob, bone, carve, chain } from '../model/sculpt-forms.js';
import { T, TAU, addMesh, vec3 } from './parts.js';
import { jewel } from './relic-gems.js';
import { carved, ease, fuse, halves, mix, sweep } from './relic-parts.js';

const two = f => [f(1), f(-1)].flat();
const EYE = [0.255, -0.03, 0.5];

/* Кость: свод, лоб, надбровья, скулы с дугами, верхняя и нижняя челюсть; глазницы, нос и виски вырезаны */
const HEAD = blend(
  [
    blob([0, 0.4, -0.2], [0.68, 0.6, 0.8], 0.1),
    blob([0, 0.42, 0.22], [0.53, 0.44, 0.38], 0.16),
    two(s => blob([s * 0.27, 0.42, 0.46], [0.2, 0.16, 0.12], 0.14)),
    blob([0, -0.02, -0.22], [0.57, 0.36, 0.6], 0.12),
    blob([0, -0.04, 0.16], [0.46, 0.34, 0.26], 0.1),
    blob([0, -0.3, 0.3], [0.33, 0.38, 0.3], 0.12),
    two(s => carve(blob([s * 0.78, 0.1, 0.24], [0.2, 0.26, 0.3], 0.14))),
    two(s => chain([[s * 0.05, 0.1, 0.57, 0.07], [s * 0.26, 0.19, 0.57, 0.085], [s * 0.47, 0.11, 0.42, 0.075], [s * 0.53, -0.05, 0.34, 0.06], [s * 0.49, -0.22, 0.36, 0.085]], 0.07)),
    two(s => chain([[s * 0.24, -0.3, 0.52, 0.07], [s * 0.43, -0.25, 0.43, 0.1], [s * 0.58, -0.19, 0.2, 0.06], [s * 0.62, -0.14, -0.05, 0.05], [s * 0.56, -0.1, -0.3, 0.06]], 0.08)),
    blob([0, -0.56, 0.34], [0.27, 0.13, 0.27], 0.07),
    chain([[0, 0.08, 0.57, 0.06], [0, -0.08, 0.655, 0.05], [0, -0.17, 0.69, 0.035]], 0.05),
    two(s => carve(blob([s * EYE[0], EYE[1], 0.62], [0.195, 0.17, 0.32], 0.04, s * -0.3))),
    two(s => carve(blob([s * 0.055, -0.36, 0.62], [0.06, 0.1, 0.24], 0.02, s * 0.3))),
    carve(blob([0, -0.27, 0.64], [0.042, 0.12, 0.2], 0.03)),
    bone([0, -0.3, 0.44], [0, -0.44, 0.55], 0.012, 0.02, 0.02),
    two(s => carve(blob([s * 0.36, -0.5, 0.52], [0.1, 0.14, 0.14], 0.08))),
    // нижняя челюсть
    two(s => chain([[0, -0.96, 0.44, 0.1], [s * 0.15, -0.97, 0.42, 0.095], [s * 0.33, -0.88, 0.22, 0.09], [s * 0.45, -0.72, 0.0, 0.1], [s * 0.49, -0.45, -0.06, 0.085], [s * 0.5, -0.2, -0.1, 0.07]], 0.06)),
    blob([0, -0.85, 0.32], [0.255, 0.1, 0.24], 0.06),
    blob([0, -0.98, 0.5], [0.1, 0.07, 0.07], 0.05),
  ],
  // мелкая бугристость
  (x, y, z) => 0.004 * Math.sin(x * 21 + y * 9) * Math.sin(y * 17 - z * 13),
);

/* Цвет кости: тени теплые, глазницы изнутри окрашены светом камня */
function aged(g, k) {
  const p = g.attributes.position,
    c = g.attributes.color,
    glow = color(k.c);
  for (let i = 0; i < p.count; i++) {
    const d = Math.hypot(Math.abs(p.getX(i)) - EYE[0], p.getY(i) - EYE[1], (p.getZ(i) - 0.4) * 0.7),
      s = k.q > 1 ? ease(0.24, 0.1, d) * 0.8 : 0,
      b = c.getX(i),
      age = mix(1, 0.72, ease(-0.2, -1, p.getY(i)) * 0.5);
    c.setXYZ(i, mix(b * age, glow.r * 1.2, s), mix(b ** 1.18 * age, glow.g * 1.2, s), mix(b ** 1.45 * age, glow.b * 1.2, s));
  }
  return g;
}

export function relicSkull(g, k) {
  const tone = color(['#8d7452', '#cdbf9e', '#d8cda8', '#d6d3c4', '#e4d3ab', '#d3c6cf', '#d2b99c', '#bfa79c', '#b9cdc6', '#fff0cf', '#f6dff0'][k.q]).multiplyScalar(k.q ? 0.46 : 0.8),
    m = metal(tone, 0.06, 0.55, { vertexColors: true, bumpMap: grit, bumpScale: 0.006, envMapIntensity: 0.75 });
  const skull = halves((box, h) => aged(carved(HEAD, box, h, 0.2, 0.2), k), [-0.86, -1.14, -1.1, 0.86, 1.08, 0.82], 0.02, 0.043, 0.078);
  fuse(g, to => {
    const t = new T.Group();
    t.rotation.x = 0.04;
    to.add(t);
    for (const x of skull) addMesh(x, m, t);
    teeth(t, k, m);
    eyes(t, k);
    if (k.g) diadem(t, k);
    if (k.g > 2) for (const s of [1, -1]) horn(t, k, s);
  });
}

/* Зуб: скругленный брусок */
function tooth() {
  const g = new T.SphereGeometry(1, 8, 6),
    p = g.attributes.position,
    f = x => Math.sign(x) * Math.abs(x) ** 0.55;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)), f(p.getY(i)), f(p.getZ(i)));
  g.computeVertexNormals();
  return g;
}

/* Два ряда зубов по дуге. На старом черепе часть выпала, на богатом один золотой */
function teeth(to, k, m) {
  const base = tooth(),
    gap = k.g ? [] : [2, 15, 18];
  for (const [row, y, h, n] of [[0, -0.7, 0.066, 10], [1, -0.815, 0.056, 10]])
    for (let i = 0; i < n; i++) {
      if (gap.includes(row * 10 + i)) continue;
      const s = (i + 0.5) / n - 0.5,
        a = s * 2.5,
        r = row ? 0.235 : 0.25,
        fang = Math.abs(s) > 0.2 && Math.abs(s) < 0.3,
        x = addMesh(base.clone(), k.g > 1 && fang && !row ? k.trim : m, to, [Math.sin(a) * r, y - (fang ? 0.008 : 0), 0.345 + Math.cos(a) * 0.24]);
      x.scale.set(0.031 + (Math.abs(s) < 0.1 ? 0.004 : 0), h + (fang ? 0.012 : 0), 0.034);
      x.rotation.y = a;
    }
}

/* Огни в глазницах: цветной шар и белая искра */
function eyes(to, k) {
  if (k.q < 2) return;
  for (const s of [1, -1]) {
    addMesh(new T.SphereGeometry(0.07 + k.g * 0.004, 14, 10), glowing(k.c, 1.1 + k.glow * 0.25), to, [s * EYE[0], EYE[1], 0.4]);
    addMesh(new T.SphereGeometry(0.034, 8, 6), glowing('#ffffff', 1.3), to, [s * EYE[0], EYE[1] + 0.01, 0.45]);
  }
}

/* Точка на кости в сторону угла a на высоте y */
function onBone(a, y, up = 0) {
  let r = 1.3;
  for (let i = 0; i < 24; i++) r -= HEAD(Math.sin(a) * r, y, Math.cos(a) * r - 0.1) * 0.8;
  return vec3(Math.sin(a) * (r + up), y, Math.cos(a) * (r + up) - 0.1);
}

/* Венец по лбу: обруч, камень, на высоких ступенях зубцы */
function diadem(to, k) {
  const y = a => 0.38 + 0.12 * Math.cos(a) * (a < 1.6 || a > TAU - 1.6 ? 1 : 0.4),
    ring = Array.from({ length: 49 }, (_, i) => onBone((i / 48) * TAU, y((i / 48) * TAU), 0.012)),
    c = new T.CatmullRomCurve3(ring.slice(0, -1), true),
    w = 0.045 + k.g * 0.012;
  addMesh(sweep(t => c.getPoint(t % 1), () => [w, 0.03], () => vec3(0, 1, 0), 64, 6), k.trim, to);
  for (const d of [w, -w]) addMesh(sweep(t => c.getPoint(t % 1).add(vec3(0, d, 0)), () => [0.018, 0.034], () => vec3(0, 1, 0), 48, 4), k.edge, to);
  const front = onBone(0, 0.5, 0.03);
  jewel(to, k, 0.115 + k.g * 0.012, [0, front.y, front.z], 0, { sy: 1.35, lean: -0.2 });
  if (k.g < 2) return;
  for (let i = 1; i < 10; i++) {
    const a = (i / 10) * TAU,
      q = onBone(a, y(a), 0.03);
    jewel(to, k, 0.045, q.toArray(), a, { sides: 6 });
  }
  if (k.g > 3)
    for (const [a, h] of [[0, 0.7], [0.4, 0.4], [-0.4, 0.4], [0.78, 0.32], [-0.78, 0.32]]) {
      // зубец прилегает к своду и загнут наружу
      const q = [0, 0.5, 1].map(t => onBone(a, Math.min(0.88, y(a) + t * h), 0.02 + t * t * 0.1).setY(y(a) + t * h)),
        b = new T.QuadraticBezierCurve3(...q);
      addMesh(sweep(t => b.getPoint(t), t => [0.1 * (1 - t) + 0.004, 0.035 * (1 - t) + 0.003], () => vec3(Math.cos(a), 0, -Math.sin(a)), 8, 6), k.trim, to);
    }
}

/* Рог из виска: кольцами, загнут вперед и вверх */
function horn(to, k, s) {
  const c = new T.CatmullRomCurve3([[0.56, 0.42, 0.02], [0.82, 0.5, 0.0], [1.02, 0.72, 0.08], [1.0, 1.02, 0.22], [0.86, 1.2, 0.34]].map(([x, y, z]) => vec3(x * s, y, z))),
    size = t => 0.15 * (1 - t) ** 0.8 * (1 + 0.09 * Math.sin(t * 60)) + 0.004;
  addMesh(sweep(t => c.getPoint(t), t => [size(t), size(t)], () => vec3(0, 0, 1), 46, 8), k.dark, to);
  const o = c.getPoint(0.12),
    x = addMesh(new T.TorusGeometry(0.145, 0.035, 6, 20), k.trim, to, o.toArray());
  x.lookAt(c.getPoint(0.2));
}
