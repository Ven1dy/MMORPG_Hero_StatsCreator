/**
 * Щиты. Кольца, амулеты и обычный щит рисованные, их красит tools/art/painted.py.
 */
import { T, TAU, addMesh, extrude, gem, mirror, setGem } from './parts.js';

/* Выпуклая поверхность по контуру: r0..r1 - доли от центра к краю, h(r) - высота */
function dome(outline, r0, r1, h, n = 14) {
  const p = [],
    ix = [],
    m = outline.length;
  for (let i = 0; i <= n; i++) {
    const r = r0 + ((r1 - r0) * i) / n;
    outline.forEach(([x, y]) => p.push(x * r, y * r, h(r)));
    if (i < n)
      for (let j = 0; j < m; j++) {
        const a = i * m + j,
          b = i * m + ((j + 1) % m);
        ix.push(a, a + m, b, b, a + m, b + m);
      }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(p.filter((_, i) => i % 3 < 2), 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
const contour = (pts, n = 120) => new T.CatmullRomCurve3(pts.map(([x, y]) => new T.Vector3(x, y, 0)), true, 'catmullrom', 0.12).getSpacedPoints(n).slice(0, -1).map(v => [v.x, v.y]);
const both = m => Object.assign(m.clone(), { side: T.DoubleSide });

/* Полотно, край, заклепки, эмблема */
function plate(g, k, pts, { bulge = 0.34, field = k.cloth, emblem = 1 } = {}) {
  const o = contour(pts),
    h = r => bulge * (1 - r * r);
  addMesh(dome(o, 0, 0.9, h), both(field), g);
  addMesh(dome(o, 0.86, 1.03, r => h(r) + 0.05 * Math.sin(((r - 0.86) / 0.17) * Math.PI), 8), both(k.trim), g);
  addMesh(dome(o, 0.76, 0.8, r => h(r) + 0.02, 3), both(k.steel), g);
  for (let i = 0; i < 12; i++) {
    const [x, y] = o[Math.floor((i / 12) * o.length)];
    addMesh(new T.SphereGeometry(0.035, 12, 8), k.edge, g, [x * 0.945, y * 0.945, h(0.945) + 0.05]);
  }
  if (!emblem) return;
  const z = bulge * 0.92;
  if (k.g > 1) {
    // крылатая звезда: лучей и перьев больше на высоких ступенях
    for (const s of [1, -1])
      for (let i = 0; i < 2 + k.g; i++) {
        const f = addMesh(extrude([[0.1, 0.03], [0.62 - i * 0.06, 0.1], [0.72 - i * 0.07, 0.0], [0.1, -0.06]].map(([x, y]) => [x * s, y]), 0.03, 0.014), k.trim, g, [0, 0.12 - i * 0.02, z + 0.02]);
        f.rotation.z = s * (0.75 - i * 0.3);
        f.rotation.y = s * 0.12;
      }
    addMesh(extrude(mirror([[0, 0.5], [0.08, 0.14], [0.05, -0.2], [0, -0.75]]), 0.05, 0.03), k.trim, g, [0, 0.1, z]);
  } else addMesh(extrude(mirror([[0, 0.55], [0.07, 0.5], [0.07, 0.07], [0.4, 0.07], [0.4, -0.07], [0.07, -0.07], [0.07, -0.6], [0, -0.66]]), 0.03, 0.02), k.steel, g, [0, 0.08, z]);
  setGem(g, k, 0.17 + k.g * 0.01, [0, 0.12, z + 0.08]);
}

export function tower(g, k) {
  plate(g, k, mirror([[0, 1.45], [0.5, 1.4], [0.82, 1.2], [0.84, 0], [0.82, -1.15], [0.45, -1.35], [0, -1.42]]), { bulge: 0.42, field: k.g ? k.cloth : k.wood });
}
export function buckler(g, k) {
  const o = Array.from({ length: 24 }, (_, i) => [Math.cos((i / 24) * TAU), Math.sin((i / 24) * TAU)]);
  plate(g, k, o, { bulge: 0.3, field: k.steel, emblem: 0 });
  addMesh(new T.SphereGeometry(0.34, 30, 16, 0, TAU, 0, X2), k.trim, g, [0, 0, 0.24]).rotation.x = Math.PI / 2;
  setGem(g, k, 0.2, [0, 0, 0.56]);
  for (let i = 0; i < 4 + k.g; i++) {
    const h = addMesh(extrude([[0.36, 0.05], [0.78, 0.09], [0.86, 0], [0.78, -0.09], [0.36, -0.05]], 0.03, 0.02), k.cloth, g, [0, 0, 0.2]);
    h.rotation.z = (i / (4 + k.g)) * TAU + 0.4;
  }
}
const X2 = Math.PI / 2;
export function ward(g, k) {
  const hex = Array.from({ length: 6 }, (_, i) => [Math.cos((i / 6) * TAU + X2), Math.sin((i / 6) * TAU + X2) * 1.18]);
  // граненый кристалл: темное поле, шесть лепестков и ребра между ними
  addMesh(extrude(hex.map(v => v.map(x => x * 0.9)), 0.05, 0.04), k.cloth, g, [0, 0, -0.04]);
  const point = (r, a) => [Math.cos(a) * r, Math.sin(a) * r * 1.18];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + X2,
      half = TAU / 12,
      pts = [...point(0.16, a + half), 0.24, ...point(0.76, a + 0.1), 0.05, ...point(0.7, a + half), 0.2, ...point(0.76, a + half * 2 - 0.1), 0.05],
      petal = new T.BufferGeometry();
    petal.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    petal.setIndex([0, 1, 2, 0, 2, 3]);
    const flat = petal.toNonIndexed();
    flat.computeVertexNormals();
    addMesh(flat, k.gem, g);
    addMesh(new T.BoxGeometry(0.045, 0.72, 0.05), k.trim, g, [Math.cos(a) * 0.5, Math.sin(a) * 0.59, 0.11]).rotation.z = a - X2;
  }
  addMesh(new T.TorusGeometry(0.98, 0.05, 12, 60), k.trim, g).scale.y = 1.15;
  addMesh(new T.TorusGeometry(0.66, 0.018, 8, 60), k.lit, g, [0, 0, 0.12]);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + X2,
      s = addMesh(extrude(mirror([[0, 0.26], [0.1, 0], [0, -0.2]]), 0.05, 0.025), k.trim, g, [Math.cos(a) * 1.02, Math.sin(a) * 1.18, 0.04]);
    s.rotation.z = a - X2;
    gem(g, k.lit, 0.05, [Math.cos(a + 0.52) * 0.66, Math.sin(a + 0.52) * 0.66, 0.13], 4, 1.5);
  }
  setGem(g, k, 0.24, [0, 0, 0.16], 8);
}
export function reflector(g, k) {
  const o = Array.from({ length: 24 }, (_, i) => [Math.cos((i / 24) * TAU), Math.sin((i / 24) * TAU) * 1.15]);
  plate(g, k, o, { bulge: 0.26, field: k.edge, emblem: 0 });
  for (const s of [1, -1]) for (const t of [1, -1]) addMesh(extrude([[0.2, 0.05], [0.62, 0.42], [0.72, 0.3], [0.3, -0.05]].map(([x, y]) => [x * s, y * t * 1.2]), 0.03, 0.016), k.trim, g, [0, 0, 0.17]);
  setGem(g, k, 0.18, [0, 0, 0.32]);
}

