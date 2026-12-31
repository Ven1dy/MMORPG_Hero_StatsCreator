/**
 * Накопитель деталей скакуна: все части складываются в одну сетку с одним материалом.
 * Цвет, шероховатость, металл и свечение лежат в вершинах, поэтому зверь рисуется за один вызов.
 */
import { color } from '../kit/math.js';
import { T } from '../kit/three.js';
import { ramp } from './mount-forms.js';

/* Краска детали: c - цвет, r - шероховатость, m - металл, e - свечение, w - вес движения */
export const paint = (c, r = 0.6, m = 0, e = 0, w = 0) => ({ c: color(c), r, m, e, w });

/* Краски качества из материалов forge/tiers.js */
export function paintsOf(k) {
  const of = (x, s = 1) => ({ ...paint(x.color, x.roughness, x.metalness), c: x.color.clone().multiplyScalar(s) }),
    lit = k.q > 1;
  return {
    steel: of(k.steel),
    dark: { ...of(k.dark, 2), r: 0.38 },
    trim: of(k.trim),
    wrap: of(k.wrap, 0.7),
    cloth: { ...of(k.cloth, k.q < 2 ? 1 : 1.5), m: 0, r: 0.75 },
    gem: { ...of(k.gem), e: k.q < 2 ? 0 : 0.35 + k.glow * 0.2 },
    lit: lit ? paint(k.c, 0.4, 0, 1.1 + k.glow * 0.35) : of(k.trim),
  };
}

/* uv гладких деталей: рисунок ворса на них не ложится */
export const PLAIN = -99;

/* Точка: место, нормаль, цвет, uv, [шероховатость, металл, свечение, вес] */
export function makeBag() {
  const pos = [],
    nor = [],
    col = [],
    uv = [],
    part = [],
    index = [],
    v3 = new T.Vector3(),
    nm = new T.Matrix3();
  const bag = {
    at: () => pos.length / 3,
    point(p, n, c, u, v, q, w = q.w) {
      pos.push(p[0], p[1], p[2]);
      nor.push(n[0], n[1], n[2]);
      col.push(c.r, c.g, c.b);
      uv.push(u, v);
      part.push(q.r, q.m, q.e, w);
      return pos.length / 3 - 1;
    },
    face: (...a) => index.push(...a),
    /* Готовая форма three.js на месте m. Без uv: точка рисунка одна, поэтому ворса на детали нет */
    form(g, q, m, w = q.w) {
      const from = bag.at(),
        { position: p, normal: n } = g.attributes;
      nm.getNormalMatrix(m);
      for (let i = 0; i < p.count; i++) {
        const a = v3.fromBufferAttribute(p, i).applyMatrix4(m).toArray(),
          b = v3.fromBufferAttribute(n, i).applyMatrix3(nm).normalize().toArray();
        bag.point(a, b, q.c, PLAIN, PLAIN, q, w);
      }
      const flip = m.determinant() < 0;
      for (let i = 0; i < (g.index?.count ?? p.count); i += 3) {
        const t = [0, 1, 2].map(j => from + (g.index ? g.index.array[i + j] : i + j));
        index.push(t[0], t[flip ? 2 : 1], t[flip ? 1 : 2]);
      }
      g.dispose();
    },
    /* Шкура из mount-skin.js */
    skin(s) {
      const from = bag.at();
      for (const [to, a] of [[pos, s.pos], [nor, s.nor], [col, s.col], [uv, s.uv], [part, s.part]]) for (let i = 0; i < a.length; i++) to.push(a[i]);
      for (let i = 0; i < s.index.length; i++) index.push(from + s.index[i]);
    },
    build() {
      const g = new T.BufferGeometry(),
        set = (k, a, n) => g.setAttribute(k, new T.BufferAttribute(new Float32Array(a), n));
      set('position', pos, 3);
      set('normal', nor, 3);
      set('color', col, 3);
      set('uv', uv, 2);
      set('part', part, 4);
      g.setIndex(new T.BufferAttribute(new Uint32Array(index), 1));
      return g;
    },
  };
  return bag;
}

/* Место: точка p и повороты r вокруг x, y, z; s - размер */
const spot = new T.Object3D();
export function matrixAt(p, r = [0, 0, 0], s = 1, parent) {
  spot.position.set(...p);
  spot.rotation.set(...r);
  Array.isArray(s) ? spot.scale.set(...s) : spot.scale.setScalar(s);
  spot.updateMatrix();
  const m = spot.matrix.clone();
  return parent ? m.premultiply(parent) : m;
}

/* Место лицом (+z) вдоль нормали n в точке p */
const Z = new T.Vector3(0, 0, 1),
  Y = new T.Vector3(0, 1, 0);
export function facing(p, n, s = 1, axis = 'z') {
  const q = new T.Quaternion().setFromUnitVectors(axis === 'z' ? Z : Y, new T.Vector3(...n).normalize());
  return new T.Matrix4().compose(new T.Vector3(...p), q, Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s));
}

/* Трубка с сечением из sides точек: row(t) = { r - толщина, w - ширина, c - цвет, k - вес }. up - куда смотрит плоская сторона */
export function strand(bag, points, q, row, { n = 8, sides = 4, up = [0, 1, 0], grain = 5 } = {}) {
  const line = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p))),
    from = bag.at(),
    side = new T.Vector3(),
    top = new T.Vector3(),
    U = new T.Vector3(...up);
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      o = line.getPoint(t),
      d = line.getTangent(t),
      { r, w = r, c = q.c, k = q.w } = row(t);
    side.crossVectors(d, U).normalize();
    top.crossVectors(side, d).normalize();
    for (let j = 0; j <= sides; j++) {
      const a = (j / sides) * Math.PI * 2,
        x = Math.cos(a),
        y = Math.sin(a),
        m = [side.x * x * r + top.x * y * w, side.y * x * r + top.y * y * w, side.z * x * r + top.z * y * w],
        l = Math.hypot(side.x * x * w + top.x * y * r, side.y * x * w + top.y * y * r, side.z * x * w + top.z * y * r) || 1;
      bag.point(
        [o.x + m[0], o.y + m[1], o.z + m[2]],
        [(side.x * x * w + top.x * y * r) / l, (side.y * x * w + top.y * y * r) / l, (side.z * x * w + top.z * y * r) / l],
        c,
        grain ? (j / sides) * grain * w * 4 : PLAIN,
        grain ? t * grain * 0.2 : PLAIN,
        q,
        k,
      );
      if (i < n && j < sides) {
        const v = from + i * (sides + 1) + j;
        bag.face(v, v + sides + 1, v + 1, v + 1, v + sides + 1, v + sides + 2);
      }
    }
  }
}

/* Толщина пряди: тонкий корень, полная середина, острый конец */
export const lockShape = t => Math.min(1, 0.45 + t * 3) * (1 - ramp(0.55, 1, t) * 0.95);
