/**
 * Общие приемы реликвий, оберегов и духов: лепка с темными впадинами, тело вращения с рельефом, лента, оправа.
 */
import { color } from '../kit/math.js';
import { setLayer } from '../kit/dispose.js';
import { mergeByMaterial } from '../model/merge.js';
import { sculpt } from '../model/sculpt.js';
import { T, TAU, addMesh } from './parts.js';

export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/* Плавный переход от a к b */
export const ease = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/* Построить во временной группе и слить детали с одним материалом: на экране остается по сетке на материал */
export function fuse(g, build) {
  const draft = new T.Group();
  build(draft);
  const done = setLayer(mergeByMaterial(draft), 0);
  g.add(done);
  return done;
}

/* Тот же материал, но с цветом вершин: им рисуются впадины и переходы. Металл чуть подсвечен своим цветом,
   чтобы большие грани не чернели, когда отражают темноту */
export function shaded(k, m) {
  k.toned ??= new Map();
  if (!k.toned.has(m)) {
    const x = Object.assign(m.clone(), { vertexColors: true });
    if (!m.emissive.getHex()) x.emissive.copy(m.color).multiplyScalar(0.13);
    k.toned.set(m, x);
  }
  return k.toned.get(m);
}

/* Цвет качества для больших поверхностей: светлое золото в тени уходит в оливковый, вместо него янтарь */
export const hue = k => color(k.q === 9 ? '#ffb325' : k.c);

/* Эмаль цвета качества: гладкая, глубокая, светится сильнее на высоких ступенях */
export const enamel = (k, deep = 0.5, o = {}) =>
  new T.MeshPhysicalMaterial({
    color: hue(k).multiplyScalar(k.q === 9 ? Math.min(1, deep * 2) : k.q ? deep : 0.8),
    metalness: 0.4,
    roughness: k.q ? 0.2 : 0.7,
    clearcoat: k.q ? 1 : 0,
    clearcoatRoughness: 0.08,
    emissive: k.c,
    emissiveIntensity: k.q < 2 ? 0 : 0.05 + k.glow * 0.05,
    vertexColors: true,
    envMapIntensity: 1.3,
    ...o,
  });

/* Покрасить вершины: f(x, y, z, i) дает яркость или [r, g, b] */
export function paint(g, f) {
  const p = g.attributes.position,
    c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const v = f(p.getX(i), p.getY(i), p.getZ(i), i);
    c.set(Array.isArray(v) ? v : [v, v, v], i * 3);
  }
  g.setAttribute('color', new T.BufferAttribute(c, 3));
  return g;
}

/* Лепка: точки во впадинах темнее. f - функция расстояния, reach - на какой глубине искать соседние стенки */
export function carved(f, box, h, reach = 0.14, dark = 0.25) {
  const g = sculpt(f, box, h),
    n = g.attributes.normal,
    p = g.attributes.position,
    uv = new Float32Array(p.count * 2);
  paint(g, (x, y, z, i) => {
    uv.set([(x + z * 0.7) * 0.55, (y + z * 0.4) * 0.55], i * 2);
    let s = 0;
    for (const r of [reach * 0.4, reach]) s += clamp(f(x + n.getX(i) * r, y + n.getY(i) * r, z + n.getZ(i) * r) / r);
    return mix(dark, 1, ease(0.15, 0.95, s / 2));
  });
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  return g;
}

/* Лепка из двух частей: перед мелкой сеткой, затылок крупной. Стык на глубине z с нахлестом не виден */
export const halves = (make, box, z, front, back) => [
  make([box[0], box[1], z - front, box[3], box[4], box[5]], front),
  make([box[0], box[1], box[2], box[3], box[4], z + back * 0.6], back),
];

/* Кольцо вокруг оси y: дробность зависит от радиуса */
export function hoop(to, m, r, y, w) {
  const x = addMesh(new T.TorusGeometry(r, w, w > 0.03 ? 7 : 5, Math.round(18 + r * 30)), m, to, [0, y, 0]);
  x.rotation.x = Math.PI / 2;
  return x;
}

/* Сетка n x m по функции at(u, v) -> [x, y, z, яркость]. loop - края v сходятся */
export function sheet(at, n, m, loop = false) {
  const p = [],
    c = [],
    uv = [],
    ix = [];
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= m; j++) {
      const [x, y, z, b = 1] = at(i / n, j / m);
      p.push(x, y, z);
      c.push(b, b, b);
      uv.push(j / m, i / n);
      if (i < n && j < m) {
        const a = i * (m + 1) + j;
        ix.push(a, a + 1, a + m + 1, a + 1, a + m + 2, a + m + 1);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  if (loop) {
    // шов: у первого и последнего столбца общая нормаль
    const q = g.attributes.normal.array;
    for (let i = 0; i <= n; i++)
      for (let d = 0; d < 3; d++) {
        const a = i * (m + 1) * 3 + d,
          b = a + m * 3;
        q[a] = q[b] = (q[a] + q[b]) / 2;
      }
  }
  return g;
}

/* Тело вращения по плавной линии [радиус, высота, острый угол]. wave(угол, высота, радиус) - рельеф: добавка к радиусу */
export function turned(rows, wave = () => 0, seg = 64, n = 40) {
  const line = new T.CatmullRomCurve3(rows.map(([r, y]) => new T.Vector3(r, y, 0)), false, 'catmullrom', 0.3);
  return sheet((u, v) => {
    // шов рисунка металла остается сзади
    const a = v * TAU + Math.PI,
      q = line.getPoint(u),
      d = wave(a, q.y, q.x),
      r = Math.max(0, q.x) + d;
    return [Math.sin(a) * r, q.y, Math.cos(a) * r, clamp(1 + d * 14, 0.3, 1)];
  }, n, seg, true);
}

/* Лента или щупальце: path(t) -> Vector3, size(t) -> [полуширина, полутолщина], side(t) -> куда смотрит ширина */
export function sweep(path, size, side, n = 30, seg = 8) {
  const e = 1e-3;
  return sheet((t, v) => {
    const o = path(t),
      dir = path(Math.min(1, t + e)).sub(path(Math.max(0, t - e))).normalize(),
      wide = side(t).clone().addScaledVector(dir, -side(t).dot(dir)).normalize(),
      thin = dir.cross(wide),
      [a, b] = size(t);
    o.addScaledVector(wide, Math.cos(v * TAU) * a).addScaledVector(thin, Math.sin(v * TAU) * b);
    return [o.x, o.y, o.z];
  }, n, seg, true);
}
