/**
 * Верх шлема по качеству: гребень, плюмаж, плавники, рога, крылья, корона с нимбом.
 */
import { TAU, vec3 } from '../../kit/math.js';
import { addMesh } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { keepApart } from '../merge.js';
import { blade, horn, leaf, plateWing, spike } from './blades.js';
import { helmPoint } from './helm-form.js';
import { ribbon } from './strip.js';
import { arch } from './surfaces.js';

const ROOF = [
  [-1, -0.2],
  [-0.75, 0.55],
  [-0.22, 1],
  [0.22, 1],
  [0.75, 0.55],
  [1, -0.2],
];

/* Средняя линия купола ото лба к затылку */
const LINE = [
  [0, 3.49],
  [0, 3.57],
  [0, 3.64],
  [180, 3.64],
  [180, 3.56],
  [180, 3.44],
  [180, 3.3],
].map(([a, y]) => helmPoint(a, y, 0.006).toArray());

export function helmCrest(bag, { q, rich }) {
  const mid = arch(LINE, { side: [1, 0, 0], half: () => 0.03, sag: () => 0.01 }),
    path = Array.from({ length: 31 }, (_, i) => [0, i / 30]);
  const tall = [0.014, 0.022, 0.034, 0.05, 0.075, 0.03, 0.036, 0.06, 0.05, 0.04, 0.03][q],
    teeth = q === 7 ? 0.045 : q === 3 || q === 4 ? 0.008 : 0;
  bag.line(mid, path, {
    mat: q ? 'plate' : 'trim',
    cut: ROOF,
    w: k => 0.02 + 0.016 * Math.sin(k * 3.1),
    h: k => 0.01 + tall * Math.sin(0.35 + k * 2.6) ** 0.8 + teeth * Math.abs(Math.sin(k * 22)),
  });
  if (rich) bag.line(mid, path, { w: k => 0.028 + 0.016 * Math.sin(k * 3.1), h: 0.008 });
  if (q === 5 || q === 6) brushPlume(bag, q);
  if (q === 4 || q === 6 || q === 8) sideFins(bag, q);
  if (q === 7) demonHorns(bag);
  if (q === 9) wings(bag);
  if (q === 10) crown(bag);
}

/* Щетка из прядей ткани вдоль гребня, выше к затылку */
function brushPlume(bag, q) {
  const n = 34,
    o = vec3(0, 3.4, 0.02);
  for (let i = 0; i < n; i++)
    for (const x of [-1, 0, 1]) {
      const k = (i + (x + 1) * 0.33) / n,
        a = 0.62 - k * 2.75,
        d = vec3(0, Math.cos(a), Math.sin(a)),
        l = (0.16 + 0.1 * Math.sin(k * 2.6)) * (q === 6 ? 1.18 : 1) * (0.94 + 0.1 * Math.sin(i * 7.7 + x * 3)),
        p0 = o.clone().addScaledVector(d, 0.265),
        p1 = p0.clone().addScaledVector(d, l * 0.6).add(vec3(x * 0.026, 0, -0.012)),
        p2 = p0.clone().addScaledVector(d, l).add(vec3(x * 0.075, -0.012 - k * 0.03, -0.05 - 0.05 * k));
      bag.add('cloth', blade([p0, p1, p2].map(v => v.toArray()), [1, 0, 0.2 * x], leaf(0.026, 0.6), 0.013, 6));
    }
}

/* Клинки-плавники над ушами */
function sideFins(bag, q) {
  const big = q === 8,
    n = big ? 4 : 2,
    len = { 4: 0.2, 6: 0.26, 8: 0.5 }[q];
  bag.mirrored(() => {
    for (let i = 0; i < n; i++) {
      const l = len * (1 - i * 0.2),
        b = [0.245, 3.4 - i * 0.035, 0.03 - i * 0.035],
        e = [0.285 + i * 0.045 + (big ? 0.03 : 0), 3.4 + l * (0.92 - i * 0.16), -0.02 - l * (0.36 + i * 0.2)],
        m = [0.29 + i * 0.03, (b[1] + e[1]) / 2 - 0.01, (b[2] + e[2]) / 2 + l * 0.14];
      bag.add(i % 2 ? 'trim' : 'plate', blade([b, m, e], [1, 0.1, 0.55], leaf(0.052 - i * 0.006, 0.6), 0.012, 12));
      if (big) bag.add('gem', blade([b, m, e].map(p => [p[0] + 0.007, p[1], p[2] + 0.006]), [1, 0.1, 0.55], spike(0.012), 0.012, 10));
    }
  });
  if (!big) return;
  bag.add('crystal', blade([[0, 3.52, 0.3], [0, 3.66, 0.26], [0, 3.9, 0.12]], [1, 0, 0], leaf(0.05, 0.4), 0.02, 12));
}

/* Рога: от висков наружу и вверх, плюс малая пара на лбу */
function demonHorns(bag) {
  bag.mirrored(() => {
    bag.add('horn', horn([[0.2, 3.46, 0.08], [0.3, 3.5, 0.13], [0.355, 3.62, 0.13], [0.345, 3.8, 0.06], [0.27, 3.99, -0.03]], 0.047, { rings: 7, seg: 8, n: 30 }));
    bag.add('trim', ribbonRing([0.225, 3.468, 0.085], [1, 0.25, 0.1], 0.048, 0.016));
    bag.add('plate', horn([[0.1, 3.55, 0.24], [0.13, 3.62, 0.29], [0.13, 3.72, 0.29]], 0.024, { rings: 5, n: 14, seg: 7 }));
    bag.add('plate', horn([[0.2, 3.13, 0.16], [0.27, 3.1, 0.2], [0.31, 3.15, 0.27]], 0.026, { rings: 4, n: 14, seg: 7 }));
  });
}

/* Кольцо вокруг оси n */
export function ribbonRing(p, n, r, w) {
  const g = new T.TorusGeometry(r, w, 5, 18),
    k = new T.Quaternion().setFromUnitVectors(vec3(0, 0, 1), vec3(...n).normalize());
  return g.applyQuaternion(k).translate(...p);
}

/* Крылья над ушами: два слоя пластинчатых перьев */
function wings(bag) {
  bag.mirrored(() =>
    plateWing(bag, {
      root: [[0.25, 3.44, 0.08], [0.25, 3.3, -0.1]],
      tip: k => [0.12 + k * 0.1, 0.5 - k * 0.42, -0.1 - k * 0.22],
      face: [1, -0.1, 0.45],
      bow: [0.16, 0, 0.12],
      n: 8,
      w: 0.036,
      layers: 3,
    }),
  );
  bag.add('trim', blade([[0, 3.52, 0.3], [0, 3.63, 0.29], [0, 3.8, 0.2]], [1, 0, 0], leaf(0.045, 0.35), 0.018, 12));
}

/* Корона из высоких граней, парящие осколки и нимб за головой */
function crown(bag) {
  for (let i = -4; i <= 4; i++) {
    const a = i * 24,
      l = 0.3 - Math.abs(i) * 0.034,
      b = helmPoint(a, 3.52, 0.02),
      o = vec3(Math.sin((a * Math.PI) / 180), 0, Math.cos((a * Math.PI) / 180));
    const at = (h, k) => b.clone().addScaledVector(o, k).add(vec3(0, h, 0)).toArray();
    bag.add(i % 2 ? 'trim' : 'plate', blade([at(0, 0), at(l * 0.5, 0.05), at(l, 0.035)], o.toArray(), leaf(0.036, 0.6), 0.014, 10));
    if (i % 2 === 0) bag.add('gem', blade([at(l * 0.12, 0.022), at(l * 0.5, 0.062), at(l * 0.8, 0.05)], o.toArray(), leaf(0.013, 0.3), 0.012, 8));
  }
  bag.mirrored(() =>
    bag.add('trim', blade([[0.25, 3.4, 0.04], [0.36, 3.5, -0.03], [0.44, 3.72, -0.12], [0.42, 3.98, -0.2]], [0.8, 0, 0.6], leaf(0.045, 0.7), 0.014, 16)),
  );
  bag.later(halo);
}

/* Нимб за головой: кольцо с лучами, медленно вращается */
function halo(group, mats) {
  const ring = keepApart(new T.Group()),
    P = [],
    N = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * TAU;
    P.push(vec3(Math.cos(a) * 0.43, Math.sin(a) * 0.43));
    N.push(vec3(0, 0, 1));
  }
  ring.position.set(0, 3.5, -0.24);
  addMesh(ribbon(P, N, { w: 0.012, h: 0.012, loop: true }), mats.rune, ring);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU,
      l = i % 3 ? 0.07 : 0.14,
      d = r => [Math.cos(a) * r, Math.sin(a) * r, 0];
    addMesh(blade([d(0.455), d(0.455 + l * 0.4), d(0.455 + l)], [0, 0, 1], leaf(i % 3 ? 0.014 : 0.024, 0.4), 0.01, 6), i % 3 ? mats.rune : mats.trim, ring);
  }
  group.add(ring);
  group.userData.tick.push(t => (ring.rotation.z = t * 0.12));
}
