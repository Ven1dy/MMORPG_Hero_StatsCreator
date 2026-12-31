/**
 * Обереги: клевер и перо. Голова волка лежит в relic-wolf.js.
 */
import { color } from '../kit/math.js';
import { barb } from '../kit/textures.js';
import { T, TAU, addMesh, lathe, shardGeometry, vec3 } from './parts.js';
import { jewel } from './relic-gems.js';
import { ease, enamel, fuse, hoop, hue, mix, shaded, sheet, sweep } from './relic-parts.js';

export { charmWolf } from './relic-wolf.js';

const FACE = vec3(0, 0, 1);
/* Край листа-сердечка: острие в начале координат, выемка наверху */
const heart = v => {
  const a = v * TAU + Math.PI;
  return [16 * Math.sin(a) ** 3 * 0.0262, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 17) * 0.0272];
};

export function charmClover(g, k) {
  const leaf = k.g ? enamel(k, 0.3) : shaded(k, k.q ? k.steel : k.wood),
    rim = k.q ? k.trim : k.steel;
  fuse(g, to => {
    for (let i = 0; i < 4; i++) {
      const o = new T.Group();
      o.rotation.set(0, 0, Math.PI / 4 + (i * Math.PI) / 2);
      const l = new T.Group();
      l.position.y = 0.04;
      l.rotation.x = 0.16;
      o.add(l);
      to.add(o);
      cloverLeaf(l, k, leaf, rim);
      if (k.g > 1) jewel(l, k, 0.05 + k.g * 0.004, [0, 0.69, 0.05], 0, { sides: 6 });
      if (k.g > 2) {
        // между листьями острые лучи
        const c = [vec3(0, 0.16, -0.06), vec3(0, 0.6, -0.05), vec3(0, k.g > 3 ? 1.0 : 0.92, -0.02)],
          ray = addMesh(sweep(t => new T.QuadraticBezierCurve3(...c).getPoint(t), t => [0.17 * Math.sin(Math.PI * (0.2 + t * 0.8)) + 0.003, 0.05 * (1 - t) + 0.002], () => vec3(1, 0, 0), 14, 8), k.trim, o);
        ray.rotation.z = Math.PI / 4;
        ray.visible = i !== 1 && i !== 3;
      }
    }
    // черешок и петля
    const stem = new T.CatmullRomCurve3([[0, 0, -0.03], [-0.02, -0.4, 0], [0.06, -0.75, 0.03], [0.26, -1.06, 0.02]].map(a => vec3(...a)));
    addMesh(sweep(t => stem.getPoint(t), t => [0.045 + 0.04 * ease(0.75, 1, t), 0.045 + 0.02 * ease(0.8, 1, t)], () => vec3(1, 0, 0), 30, 10), rim, to);
    addMesh(new T.CylinderGeometry(0.04, 0.05, 0.75, 12), rim, to, [0, 0.42, -0.02]);
    addMesh(new T.TorusGeometry(0.135, 0.04, 12, 36), rim, to, [0, 0.92, 0]);
    if (k.g) hoop(to, k.edge, 0.055, 0.76, 0.02);
    if (k.g) jewel(to, k, 0.12 + k.g * 0.012, [0, 0, 0.13], 0, { sides: 10 });
    else addMesh(new T.SphereGeometry(0.1, 16, 12), rim, to, [0, 0, 0.08]).scale.z = 0.7;
    if (k.g > 3) addMesh(new T.TorusGeometry(0.95, 0.042, 7, 64), k.trim, to, [0, 0, -0.06]);
    if (k.g > 3) for (let i = 0; i < 4; i++) jewel(to, k, 0.055, [Math.cos((i + 0.5) * Math.PI / 2) * 0.95, Math.sin((i + 0.5) * Math.PI / 2) * 0.95, -0.03]);
  });
}

/* Лист: две выпуклые доли, сгиб, прожилки и ободок */
function cloverLeaf(to, k, m, rim) {
  const mid = [0, 0.46],
    high = (x, y, u) => {
      const lobe = Math.sqrt(Math.max(0, 1 - u ** 3));
      return 0.13 * lobe * (0.45 + 0.55 * ease(0, 0.17, Math.abs(x))) + 0.012 * Math.sin((y * 0.9 - Math.abs(x)) * 34) * lobe * ease(0, 0.1, Math.abs(x));
    },
    side = s => sheet((u, v) => {
      const [hx, hy] = heart(s * v),
        x = mid[0] + (hx - mid[0]) * u,
        y = mid[1] + (hy - mid[1]) * u,
        z = high(x, y, u);
      return [x, y, s > 0 ? z : -z * 0.5, mix(0.25, 1.45, ease(0.05, 0.75, y)) * mix(0.4, 1, ease(0, 0.12, Math.abs(x)))];
    }, s > 0 ? 9 : 3, 56);
  addMesh(side(-1), m, to);
  addMesh(side(1), m, to);
  addMesh(sweep(t => vec3(...heart(t), 0), () => [0.03, 0.045], () => vec3(1, 0.3, 1), 56, 6), rim, to);
  const vein = (pts, w) => {
    const c = new T.CatmullRomCurve3(pts.map(([x, y]) => vec3(x, y, high(x, y, Math.hypot(x / 0.42, (y - 0.46) / 0.4) * 0.9) + 0.004)));
    addMesh(sweep(t => c.getPoint(t), t => [w * (1 - t * 0.7), w * 0.8 * (1 - t * 0.7)], () => vec3(1, 0.4, 0), 8, 5), k.g ? k.edge : rim, to);
  };
  vein([[0, 0.05], [0, 0.35], [0, 0.6]], 0.022);
  for (const s of [1, -1]) for (const [a, x, y] of [[0.16, 0.24, 0.42], [0.3, 0.25, 0.62]]) vein([[0, a], [s * x * 0.5, mix(a, y, 0.62)], [s * x, y]], 0.013);
}

export function charmFeather(g, k) {
  const base = k.g ? hue(k).multiplyScalar(0.75) : color(k.q ? '#a9a294' : '#7d6a55'),
    m = new T.MeshPhysicalMaterial({ color: base, map: barb, bumpMap: barb, bumpScale: 0.012, metalness: 0.25, roughness: 0.42, vertexColors: true, side: T.DoubleSide, emissive: k.g ? k.c : '#000', emissiveIntensity: 0.03 + k.glow * 0.045 });
  fuse(g, to => {
    plume(to, k, m, [[0.46, 0.86, 0], [0.24, 0.42, 0.1], [-0.16, -0.24, 0.16], [-0.72, -0.98, 0]], 0.33);
    if (k.g > 2) plume(to, k, m, [[0.42, 0.84, -0.1], [0.0, 0.46, -0.12], [-0.42, 0.06, -0.1], [-0.86, -0.36, -0.04]], 0.2);
    addMesh(new T.TorusGeometry(0.15, 0.042, 12, 36), k.q ? k.trim : k.wood, to, [0.55, 0.98, 0]);
    // обмотка у кольца
    const o = new T.Group();
    o.position.set(0.4, 0.74, 0.03);
    o.rotation.z = -0.44;
    to.add(o);
    addMesh(lathe([[0.03, -0.14], [0.055, -0.12], [0.065, 0], [0.06, 0.1], [0.03, 0.14]]), k.wrap, o);
    for (const y of [-0.12, -0.04, 0.04, 0.12]) hoop(o, k.g ? k.trim : k.wrap, 0.06, y, 0.018);
    if (k.g) jewel(o, k, 0.085, [0, 0, 0.07], 0, { sy: 1.3 });
    beads(to, k, [[0.55, 0.84, 0.02], [0.6, 0.5, 0.1], [0.52, 0.1, 0.12], [0.5, -0.28, 0.1]], 9);
    beads(to, k, [[0.58, 0.84, -0.02], [0.7, 0.55, 0.02], [0.76, 0.2, 0.03], [0.82, -0.06, 0.02]], 7);
  });
}

/* Перо: опахало с разрывами по краю, стержень, пух у основания */
function plume(to, k, m, pts, w) {
  const c = new T.CatmullRomCurve3(pts.map(p => vec3(...p))),
    wide = u => w * (ease(0.05, 0.3, u) * 0.86 + 0.14 * ease(0.08, 0.6, u)) * Math.max(0, 1 - ease(0.5, 1.02, u) ** 1.5) ** 0.75,
    cuts = [[0.4, 1], [0.52, -1], [0.67, 1], [0.8, -1]];
  addMesh(sheet((t, v) => {
    const u = mix(0.12, 1, t),
      s = v * 2 - 1,
      e = Math.abs(s),
      o = c.getPoint(u),
      d = c.getTangent(u),
      cut = cuts.reduce((x, [p, z]) => (z * s > 0 ? Math.max(x, (u < p ? ease(0.035, 0, p - u) : ease(0.007, 0, u - p)) * 0.38) : x), 0),
      r = wide(u) * s * (s > 0 ? 1.12 : 0.88) * (1 - cut * e),
      far = e * wide(u) * 0.42;
    return [o.x - d.y * r + d.x * far, o.y + d.x * r + d.y * far, o.z - e * e * 0.1 + 0.05 * Math.sin(e * 3), mix(0.35, 1.5, u) * mix(0.8, 1.1, e) * (1 - 0.45 * ease(0.02, 0, Math.abs(((u * 4.2 + e * 0.25) % 1) - 0.5) - 0.12)) * (1 - cut * 0.6)];
  }, 150, 14), m, to);
  addMesh(sweep(t => c.getPoint(t * 0.985).add(vec3(0, 0, 0.02)), t => [0.03 * (1 - t * 0.85), 0.03 * (1 - t * 0.85)], () => FACE, 40, 8), k.g ? k.edge : k.wood, to);
  for (let i = 0; i < 8; i++) {
    const s = i % 2 ? 1 : -1,
      o = c.getPoint(0.13 + i * 0.012),
      q = new T.QuadraticBezierCurve3(o, o.clone().add(vec3(s * 0.12, -0.02 - i * 0.01, 0.05)), o.clone().add(vec3(s * (0.16 - i * 0.004), -0.2 - i * 0.012, 0.02)));
    addMesh(sweep(t => q.getPoint(t), t => [0.024 * (1 - t) + 0.002, 0.008], () => vec3(1, 0, 0.2), 8, 6), m, to);
  }
}

/* Шнур с бусинами: камень, металл, на конце подвеска */
function beads(to, k, pts, n) {
  const c = new T.CatmullRomCurve3(pts.map(p => vec3(...p)));
  addMesh(sweep(t => c.getPoint(t), () => [0.016, 0.016], () => FACE, 24, 6), k.wrap, to);
  for (let i = 0; i < n; i++) {
    const p = c.getPoint(0.24 + (i / n) * 0.76).toArray(),
      stone = i % 3 !== 1;
    addMesh(new T.SphereGeometry(stone ? 0.062 : 0.045, 10, 7), stone ? (k.q ? (k.toned?.bead ?? ((k.toned ??= new Map()).bead = enamel(k, 0.6))) : k.wood) : k.q ? k.trim : k.steel, to, p).scale.y = stone ? 0.92 : 0.7;
  }
  const e = pts[pts.length - 1];
  if (k.g) addMesh(shardGeometry(0.06, 0.32, 6), k.gem, to, [e[0], e[1] - 0.03, e[2]]).rotation.z = Math.PI;
  else addMesh(lathe([[0, -0.16], [0.05, -0.1], [0.035, 0]]), k.steel, to, e);
}
