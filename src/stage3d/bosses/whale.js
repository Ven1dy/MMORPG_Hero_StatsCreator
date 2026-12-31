/**
 * Небесный Кит: плывет над грозовыми облаками, плавники в перьях, на спине панцирь с кристаллами, на боках созвездия.
 */
import { T } from '../kit/three.js';
import { glow, mix, paint, put, rgb, step } from '../beasts/pet-mesh.js';
import { cast, warp } from './clay.js';
import { surface, unit } from './details.js';
import { bolts, clouds } from './fx-sky.js';
import { sparks } from './fx.js';
import { fluke, wingFin } from './whale-fins.js';
import { AXIS, fBody, SKY, STAR, whaleBody } from './whale-body.js';

/* Ось тела в точке z */
const axisAt = z => {
  const i = Math.max(1, AXIS.findIndex(a => a[1] >= z)),
    [a, b] = [AXIS[i - 1], AXIS[i]];
  return [0, a[0] + ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]), z];
};

/* Тело изогнуто: хвост и нос уходят в одну сторону. Возвращает сдвиг и поворот вокруг вертикали */
const curve = z => {
  const back = Math.min(0, z - 0.4),
    front = Math.max(0, z - 0.9);
  return [0.085 * back * back + 0.05 * front * front, Math.atan(0.17 * back + 0.1 * front)];
};

/* Хвост бьет вверх и вниз, волна идет от груди. Плавники машут, вес растет к концу */
function motion([x, y, z]) {
  const a = Math.abs(x),
    tail = step(0.4, -3.6, z),
    fin = a > 0.95 && z < 1.5 && z > -2.2 ? step(0.9, 3.4, a) * step(-3, -1.5, z) : 0;
  return fin > 0.01 ? [-Math.sign(x) * fin * 0.1, fin * 0.42 + 0.05, 0, a * -0.5 + 0.6] : [0, 0.05 + tail * tail * 0.42, 0, 0.6 + (0.6 - Math.min(z, 0.6)) * -0.42];
}

/* Кристаллы вдоль хребта растут пучками */
function crystals() {
  const out = [];
  for (const [z, x, h] of [[1.0, 0, 0.42], [0.62, 0.16, 0.6], [0.5, -0.14, 0.78], [0.2, 0.05, 1.0], [-0.12, -0.17, 0.66], [-0.3, 0.14, 0.82], [-0.7, 0, 0.7], [-1.0, 0.09, 0.46], [-1.35, -0.03, 0.5], [-1.8, 0.02, 0.36]]) {
    const u = unit([x * 1.6, 1, -0.28]),
      p = surface(fBody, axisAt(z), u),
      r = h * 0.13,
      g = new T.CylinderGeometry(r, r * 0.8, h * 0.7, 6, 1, true).toNonIndexed(),
      tip = new T.CylinderGeometry(0, r, h * 0.34, 6, 1, true).toNonIndexed();
    g.translate(0, h * 0.3, 0);
    tip.translate(0, h * 0.82, 0);
    for (const q of [g, tip]) {
      q.computeVertexNormals();
      q.rotateX(Math.PI / 2);
      const m = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(...u));
      q.applyQuaternion(m);
      out.push(paint(put(q, p), v => mix(rgb('#07285c'), rgb('#4fb0e6'), Math.hypot(...v.map((c, i) => c - p[i])) / h), [0.2, -0.6, 0.15, 1]));
    }
  }
  return out;
}

/* Созвездия: точки на боку и тонкие линии между ними */
const STARS = [
  [[0.12, 0.12], [0.02, -0.3], [-0.12, -0.8], [0.1, -1.25]],
  [[0.02, -0.3], [-0.42, -0.15], [-0.36, -0.6]],
  [[0.1, -1.25], [-0.15, -1.6], [0.0, -2.05]],
];
function constellations() {
  const out = [];
  for (const s of [1, -1])
    for (const line of STARS) {
      const on = line.map(([h, z]) => surface(fBody, axisAt(z), unit([s, h, 0])).map((v, i) => v + [s, h, 0][i] * 0.008));
      on.forEach((p, i) => out.push(paint(put(new T.OctahedronGeometry(0.022 + 0.012 * ((i * 5) % 3), 0), p), glow(STAR, 3.2), [0.3, 0, 0, 1])));
      for (let i = 1; i < on.length; i++) {
        /* линия идет по поверхности: середина тоже прижата к телу */
        const [h, z] = line[i].map((v, q) => (v + line[i - 1][q]) / 2),
          mid = surface(fBody, axisAt(z), unit([s, h, 0])).map((v, q) => v + [s, h, 0][q] * 0.008),
          c = new T.CatmullRomCurve3([on[i - 1], mid, on[i]].map(p => new T.Vector3(...p)));
        out.push(paint(new T.TubeGeometry(c, 6, 0.006, 4), glow(STAR, 1.6), [0.3, 0, 0, 1]));
      }
    }
  return out;
}

export async function whale(rest) {
  const body = await whaleBody(rest),
    parts = [body];
  for (const grow of [() => wingFin(1), () => wingFin(-1), fluke, crystals, constellations]) {
    await rest();
    parts.push(grow());
  }
  const g = new T.Group();
  g.add(
    await cast(parts.flat(Infinity).map(p => warp(p, curve)), { repeat: 0.9, depth: 0.022, pulse: 0.55, rim: '#1f4f8a', ember: STAR, heat: 1.6 }, motion, rest),
    clouds(),
    bolts([[[-1.9, 0.75, 0.6], [-1.2, 0.1, 1.0]], [[1.5, 0.8, -0.8], [2.2, 0.15, -0.3]], [[0.2, 0.75, -1.8], [-0.5, 0.05, -1.5]], [[1.2, 0.7, 1.4], [0.5, 0.05, 1.7]]], '#8fd4ff'),
    sparks(80, () => [(Math.random() - 0.5) * 6, 0.6 + Math.random() * 2, (Math.random() - 0.5) * 6], { c: '#8fd8ff', rise: [0, 0.9, -0.5], size: 0.04, speed: 0.13 }),
  );
  return g;
}
