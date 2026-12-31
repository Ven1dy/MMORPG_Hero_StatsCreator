/**
 * Верстак ювелира: собирает детали вещи в один предмет на материал, считает мягкие и острые ребра, патину и тени в углублениях.
 */
import { T } from '../kit/three.js';

/* Материалы украшения: металлы качества и камни с окраской по граням */
const MAKERS = {
  enamel: k => Object.assign(k.cloth.clone(), { roughness: 0.3, bumpScale: 0.004 }),
  gem: k => Object.assign(k.gem.clone(), { emissiveIntensity: k.gem.emissiveIntensity * 0.35, clearcoat: 1, envMapIntensity: 1.9 }),
  glass: k => Object.assign(k.gem.clone(), { flatShading: false, emissiveIntensity: k.gem.emissiveIntensity * 0.5, metalness: 0.35, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03 }),
  pupil: () => new T.MeshStandardMaterial({ color: '#050406', roughness: 0.5 }),
  // прозрачное стекло: видны только блики
  lens: () =>
    new T.MeshPhysicalMaterial({
      color: '#000000',
      roughness: 0.04,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      envMapIntensity: 1.3,
    }),
};
const material = (k, name) => {
  const m = MAKERS[name] ? MAKERS[name](k) : k[name].clone();
  // рельеф царапин вблизи показывает сетку точек рисунка: на мелкой вещи хватает их цвета
  if (m.map) m.bumpMap = null;
  m.vertexColors = name !== 'lit' && name !== 'lens';
  return m;
};

/* Нормали: грани, сходящиеся под углом меньше deg, сливаются в гладкую поверхность */
function creased(p, deg) {
  const n = p.length / 9,
    f = new Float32Array(n * 3),
    len = new Float32Array(n),
    near = new Map(),
    out = new Float32Array(p.length),
    lim = Math.cos((deg * Math.PI) / 180),
    key = v => ((Math.round(p[v] * 4000) + 32768) * 65536 + Math.round(p[v + 1] * 4000) + 32768) * 65536 + Math.round(p[v + 2] * 4000) + 32768;
  for (let i = 0; i < n; i++) {
    const o = i * 9,
      [ax, ay, az, bx, by, bz] = [p[o + 3] - p[o], p[o + 4] - p[o + 1], p[o + 5] - p[o + 2], p[o + 6] - p[o], p[o + 7] - p[o + 1], p[o + 8] - p[o + 2]];
    f[i * 3] = ay * bz - az * by;
    f[i * 3 + 1] = az * bx - ax * bz;
    f[i * 3 + 2] = ax * by - ay * bx;
    len[i] = Math.hypot(f[i * 3], f[i * 3 + 1], f[i * 3 + 2]) || 1e-9;
    for (let j = 0; j < 3; j++) {
      const c = key(o + j * 3);
      near.has(c) ? near.get(c).push(i) : near.set(c, [i]);
    }
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 3; j++) {
      const v = i * 9 + j * 3;
      let x = 0,
        y = 0,
        z = 0;
      for (const q of near.get(key(v))) {
        const d = (f[i * 3] * f[q * 3] + f[i * 3 + 1] * f[q * 3 + 1] + f[i * 3 + 2] * f[q * 3 + 2]) / (len[i] * len[q]);
        if (d < lim && q !== i) continue;
        x += f[q * 3];
        y += f[q * 3 + 1];
        z += f[q * 3 + 2];
      }
      const l = Math.hypot(x, y, z) || 1;
      out.set([x / l, y / l, z / l], v);
    }
  return out;
}

/* Развертка по главной оси грани: патина одного размера на всех деталях, край рисунка лежит за пределами вещи */
function boxed(p, nr) {
  const uv = new Float32Array((p.length / 3) * 2);
  for (let i = 0; i < p.length; i += 9) {
    const [x, y, z] = [0, 1, 2].map(a => Math.abs(nr[i + a] + nr[i + 3 + a] + nr[i + 6 + a])),
      [a, b] = z >= x && z >= y ? [0, 1] : x > y ? [2, 1] : [0, 2];
    for (let j = 0; j < 3; j++) uv.set([p[i + j * 3 + a] * 0.38 + 0.5, p[i + j * 3 + b] * 0.38 + 0.5], (i / 3 + j) * 2);
  }
  return uv;
}

const SIZE = 2.1;

/* Углубления темнее: множитель цвета растет от нижней плоскости к верхней, спинка вещи не темнеет */
export const hollow = (lo, hi, dark = 0.4) => (x, y, z) => {
  if (z < lo) return 0.85;
  const t = Math.min(1, Math.max(0, (z - lo) / (hi - lo)));
  return dark + (1 - dark) * t * t * (3 - 2 * t);
};

/**
 * add(материал, форма, место, поворот, размер, угол ребра), at(матрица, работа) - вложенная система координат,
 * done() складывает в g по одному предмету на материал.
 */
export function jeweler(g, k, shade = () => 1) {
  const bins = {};
  let base = new T.Matrix4();
  const add = (name, geo, p = [0, 0, 0], r = [0, 0, 0], s = 1, deg = 38) => {
    const m = p.isMatrix4 ? p.clone() : place(p, r, s);
    m.premultiply(base);
    const flat = geo.index ? geo.toNonIndexed() : geo.clone();
    flat.applyMatrix4(m);
    const pos = flat.attributes.position.array,
      tint = flat.attributes.color?.array,
      col = tint ? Float32Array.from(tint) : new Float32Array(pos.length);
    if (!tint) for (let i = 0; i < pos.length; i += 3) col.fill(shade(pos[i], pos[i + 1], pos[i + 2]), i, i + 3);
    // отражение выворачивает грани: меняем порядок вершин обратно
    if (m.determinant() < 0)
      for (const a of [pos, col])
        for (let i = 0; i < a.length; i += 9) for (let j = 3; j < 6; j++) [a[i + j], a[i + j + 3]] = [a[i + j + 3], a[i + j]];
    const normal = creased(pos, deg);
    (bins[name] ??= []).push({ position: pos, normal, uv: boxed(pos, normal), color: col });
    geo.dispose();
  };
  const at = (m, work) => {
    const was = base;
    base = was.clone().multiply(m);
    work();
    base = was;
  };
  const done = () => {
    // вещь по центру, большая сторона SIZE
    const box = new T.Box3();
    for (const name in bins) for (const b of bins[name]) box.union(new T.Box3().setFromArray(b.position));
    const c = box.getCenter(new T.Vector3()),
      z = box.getSize(new T.Vector3()),
      fit = SIZE / Math.max(z.x, z.y);
    for (const name in bins) {
      const geo = new T.BufferGeometry();
      for (const [a, size] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]) {
        const all = new Float32Array(bins[name].reduce((s, b) => s + b[a].length, 0));
        let o = 0;
        for (const b of bins[name]) all.set(b[a], o), (o += b[a].length);
        geo.setAttribute(a, new T.BufferAttribute(all, size));
      }
      geo.translate(-c.x, -c.y, 0).scale(fit, fit, fit);
      const mesh = new T.Mesh(geo, material(k, name));
      if (name === 'lens') mesh.renderOrder = 2;
      g.add(mesh);
    }
  };
  return { add, at, done, k };
}

/* Матрица места, поворота и размера */
export const place = (p = [0, 0, 0], r = [0, 0, 0], s = 1) =>
  new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(...(Array.isArray(s) ? s : [s, s, s])));
