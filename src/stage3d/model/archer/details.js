/**
 * Мелкие детали: ремни с пряжками, строчка, заклепки, камни в оправе, перья, второй тон материала.
 */
import { addMesh } from '../../kit/shapes.js';
import { barb } from '../../kit/textures.js';
import { T } from '../../kit/three.js';
import { noise } from './curves.js';
import { spot, trace } from './maps.js';
import { cordProfile, rimProfile, strapProfile, surface, sweep } from './mesh.js';
import { wearable } from '../materials.js';

const V = T.Vector3;

/* Копия материала с другим цветом; проявление и рисунок поверхности остаются от образца */
export function tone(m, k, mix, amount = 0.3, o = {}) {
  const c = m.clone();
  c.color.multiplyScalar(k);
  if (mix) c.color.lerp(mix, amount);
  return Object.assign(c, o);
}

/* Перо: рисунок бородок, glow - сила свечения */
export const featherMaterial = (s, glow = 0) =>
  wearable(
    new T.MeshStandardMaterial({
      color: s.cloth.color.clone().lerp(s.trim.color, 0.35),
      vertexColors: true,
      map: barb,
      roughness: 0.5,
      side: T.DoubleSide,
      emissive: s.gem.color.clone(),
      emissiveMap: barb,
      emissiveIntensity: glow,
    }),
    s.gem.userData.u,
    'smooth',
  );

/* Много одинаковых мелочей одной сеткой: лишних вызовов отрисовки нет. places - матрицы */
export function repeat(g, m, places, to) {
  const base = g.index ? g.toNonIndexed() : g,
    size = base.attributes.position.count,
    out = new T.BufferGeometry(),
    a = { position: new Float32Array(size * 3 * places.length), normal: new Float32Array(size * 3 * places.length) };
  /* Матрицы без масштаба: нормали поворачиваются теми же числами */
  places.forEach(({ elements: e }, k) => {
    for (let i = 0; i < size * 3; i += 3) {
      const o = k * size * 3 + i;
      for (const [name, at] of [['position', 1], ['normal', 0]]) {
        const [x, y, z] = base.attributes[name].array.subarray(i, i + 3);
        for (let j = 0; j < 3; j++) a[name][o + j] = e[j] * x + e[j + 4] * y + e[j + 8] * z + e[j + 12] * at;
      }
    }
  });
  for (const k in a) out.setAttribute(k, new T.BufferAttribute(a[k], 3));
  return addMesh(out, m, to);
}

/* Заклепки по точкам [x, y] разметки */
export const rivets = (to, map, pts, m, r = 0.011, h = 0) =>
  repeat(
    new T.SphereGeometry(r, 7, 2, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.7),
    m,
    pts.map(p => spot(map, p[0], p[1], h).m),
    to,
  );

/* Строчка вдоль линии: стежки длиной size через промежуток */
export function stitch(to, map, pts, m, h = 0, size = 0.02) {
  const line = trace(map, pts, h, 60);
  let len = 0;
  for (let i = 1; i < line.length; i++) len += line[i].p.distanceTo(line[i - 1].p);
  const n = Math.max(2, Math.round(len / (size * 1.9))),
    c = trace(map, pts, h, n),
    places = [];
  for (let i = 0; i < n; i++) {
    const t = c[i + 1].p.clone().sub(c[i].p).normalize(),
      s = new V().crossVectors(c[i].n, t);
    places.push(new T.Matrix4().makeBasis(t, s, c[i].n).setPosition(c[i].p));
  }
  return repeat(new T.OctahedronGeometry(1).scale(size * 0.5, size * 0.17, size * 0.17), m, places, to);
}

/* Рамка пряжки с язычком в точке разметки, turn - поворот вокруг нормали */
export function buckle(to, at, w, h, m, turn = 0) {
  const flat = [],
    n = new V(0, 0, 1),
    r = Math.min(w, h) * 0.3,
    place = at.m.clone().multiply(new T.Matrix4().makeRotationZ(turn));
  for (let q = 0; q < 4; q++)
    for (let i = 0; i < 4; i++) {
      const a = (q + i / 3) * (Math.PI / 2),
        sx = q === 0 || q === 3 ? 1 : -1,
        sy = q < 2 ? 1 : -1;
      flat.push({ p: new V(sx * (w - r) + Math.cos(a) * r, sy * (h - r) + Math.sin(a) * r, 0.008), n });
    }
  const b = Math.min(w, h) * 0.2;
  addMesh(sweep(flat, [[-b, -b], [-b, b * 0.6], [-b * 0.4, b], [b * 0.4, b], [b, b * 0.6], [b, -b]], { closed: true }).applyMatrix4(place), m, to);
  const tongue = [-1, 0, 1.15].map((x, i) => ({ p: new V(x * w * 0.92, 0, [0.006, 0.018, 0.02][i]), n }));
  addMesh(sweep(tongue, cordProfile(b * 0.6), { size: t => 1.2 - t * 0.4 }).applyMatrix4(place), m, to);
}

/* Ремень по точкам разметки: лента, строчка по краям, m = { strap, thread } */
export function strap(to, map, pts, w, m, { h = 0.004, th = 0.01, n = 28, closed = false } = {}) {
  addMesh(sweep(trace(map, pts, h, n, closed), strapProfile(w, th), { closed }), m.strap, to);
  if (!m.thread || closed) return;
  const line = trace(map, pts, h.call ? (x, y) => h(x, y) + th : h + th, n),
    places = [];
  for (let i = 1; i < line.length - 1; i++) {
    const t = line[i + 1].p.clone().sub(line[i - 1].p).normalize(),
      s = new V().crossVectors(line[i].n, t);
    for (const k of [-0.72, 0.72])
      places.push(new T.Matrix4().makeBasis(t, s, line[i].n).setPosition(line[i].p.clone().addScaledVector(s, k * w)));
  }
  repeat(new T.OctahedronGeometry(1).scale(0.012, 0.003, 0.003), m.thread, places, to);
}

/* Камень-капля в оправе: граненый кабошон и ободок */
export function jewel(to, at, w, h, s, turn = 0) {
  const n = new V(0, 0, 1),
    place = at.m.clone().multiply(new T.Matrix4().makeRotationZ(turn)),
    ring = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2,
      c = Math.cos(a),
      k = 1 - 0.28 * Math.abs(c) ** 3;
    ring.push({ p: new V(Math.sin(a) * w * k, c * h, 0.004), n });
  }
  const g = new T.SphereGeometry(1, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).toNonIndexed();
  g.computeVertexNormals();
  addMesh(g.scale(w * 0.92, h * 0.94, Math.min(w, h) * 0.75).applyMatrix4(place), s.gem, to);
  addMesh(sweep(ring, rimProfile(Math.min(w, h) * 0.26), { closed: true }).applyMatrix4(place), s.trim, to);
}

/* Перо от матрицы m: полуширина w, длина l, изгиб bend назад. Края с надрывами, развертка под рисунок бородок */
export function plume(to, m, w, l, bend, mat, seed = 1) {
  const n = 12,
    g = surface(4, n, (u, v) => {
      const s = u * 2 - 1,
        side = s < 0 ? 0 : 7,
        torn = 1 - 0.3 * Math.max(0, noise(v * 9 + seed * 5.3 + side, seed)) ** 1.5,
        e = w * Math.sin(Math.PI * (0.06 + 0.94 * v) ** 0.72) ** 0.62 * torn + 0.003;
      return new V(s * e + bend * 0.5 * v * v, l * (v - Math.abs(s) * 0.05), -bend * v * v - Math.abs(s) * e * 0.35).applyMatrix4(m);
    }, (u, v) => (0.3 + 0.9 * v) * (0.75 + 0.5 * Math.abs(u - 0.5))),
    uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (i % 5) / 4, Math.floor(i / 5) / n);
  addMesh(g, mat, to);
}
