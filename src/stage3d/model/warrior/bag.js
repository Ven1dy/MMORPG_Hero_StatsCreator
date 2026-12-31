/**
 * Накопитель деталей слота: собирает формы по материалам и отдает одну сетку на материал.
 */
import { TAU } from '../../kit/math.js';
import { T } from '../../kit/three.js';
import { copyPlaced } from '../copy.js';
import { geometry, shell } from './shell.js';
import { edge, place, strip } from './strip.js';

/* Низкий купол заклепки, лицо +z */
const DOME = (() => {
  const g = new T.SphereGeometry(1, 6, 2, 0, TAU, 0, Math.PI / 2);
  return g.rotateX(Math.PI / 2).scale(1, 1, 0.7);
})();

/* Граненый камень: n углов, площадка сверху, лицо +z */
const CUTS = {};
export function gemCut(n = 8) {
  if (CUTS[n]) return CUTS[n];
  const ring = (r, z, d) => Array.from({ length: n }, (_, i) => {
      const a = ((i + d) / n) * TAU + Math.PI / 2;
      return [Math.cos(a) * r, Math.sin(a) * r, z];
    }),
    a = ring(1, 0, 0),
    b = ring(0.62, 0.55, 0.5),
    f = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    f.push(a[i], a[j], b[i], a[j], b[j], b[i], [0, 0, 0.62], b[i], b[j]);
  }
  return (CUTS[n] = geometry(f.flat(), f.flatMap(v => [v[0], v[1]]), f.map((_, i) => i)));
}

const BEZEL = n => new T.TorusGeometry(1.08, 0.2, 3, n);

export class Bag {
  constructor(rich = 0) {
    this.wide = 1 + rich * 0.16;
    this.lists = {};
    this.extra = [];
    this.tf = null;
  }

  /* Все, что добавит fn, пройдет через матрицу m. Отражение сохраняет наружную сторону */
  within(m, fn) {
    const old = this.tf;
    this.tf = old ? old.clone().multiply(m) : m;
    fn();
    this.tf = old;
  }

  mirrored(fn) {
    fn();
    this.within(new T.Matrix4().makeScale(-1, 1, 1), fn);
  }

  /* То же для долгих деталей: fn - генератор, между его шагами страница успевает нарисовать кадр */
  *withinSteps(m, fn) {
    const old = this.tf;
    this.tf = old ? old.clone().multiply(m) : m;
    yield* fn();
    this.tf = old;
  }

  *mirroredSteps(fn) {
    yield* fn();
    yield* this.withinSteps(new T.Matrix4().makeScale(-1, 1, 1), fn);
  }

  add(mat, g, m) {
    const full = this.tf ? (m ? this.tf.clone().multiply(m) : this.tf) : m;
    (this.lists[mat] ??= []).push([g, full]);
    return g;
  }

  /* Пластина с кантом. rim: { on: края, w, h, mat }, остальное уходит в shell */
  plate(at, o = {}) {
    this.add(o.mat || 'plate', shell(at, o));
    if (o.rim) this.rim(at, o.rim);
    return at;
  }

  rim(at, { on = 'all', w = 0.013, h = 0.009, mat = 'trim' } = {}) {
    for (const k of on === 'tb' || on === 'rl' ? on : [on]) this.add(mat, strip(at, edge(at, k), { w: w * this.wide, h, loop: k === 'all' }));
  }

  line(at, path, o = {}) {
    this.add(o.mat || 'trim', strip(at, path, { w: 0.006, h: 0.005, ...o }));
  }

  rivets(at, points, r = 0.0095, mat = 'trim') {
    for (const [s, t] of points) this.add(mat, DOME, place(at, s, t, { scale: r }));
  }

  /* Камень в оправе: w и h - полуразмеры */
  gem(at, s, t, { w = 0.03, h = w, n = 8, turn = 0, lift = 0, rim = 'trim' } = {}) {
    this.gemAt(place(at, s, t, { turn, lift }), { w, h, n, rim });
  }

  gemAt(m, { w = 0.03, h = w, n = 8, rim = 'trim' } = {}) {
    const k = new T.Matrix4().makeScale(w, h, Math.min(w, h));
    this.add('gem', gemCut(n), m.clone().multiply(k));
    if (rim) this.add(rim, BEZEL(n < 8 ? n * 2 : 14), m.clone().multiply(k));
  }

  /* Деталь со своим материалом или движением: fn(группа, материалы, цвет камня) */
  later(fn) {
    this.extra.push(fn);
  }

  /* Готовая вещь: одна форма на материал и отложенные детали. Слияние каждого материала - отдельный шаг */
  *pack() {
    const forms = [];
    for (const [mat, list] of Object.entries(this.lists)) {
      forms.push([mat, merge(list)]);
      yield;
    }
    return { forms, extra: this.extra };
  }
}

/* Слить формы с матрицами в одну. Рисунок материала не зависит от UV, поэтому они отбрасываются */
export function merge(list) {
  let verts = 0,
    count = 0;
  for (const [g] of list) {
    verts += g.attributes.position.count;
    count += g.index ? g.index.count : g.attributes.position.count;
  }
  const p = new Float32Array(verts * 3),
    nm = new Float32Array(verts * 3),
    ix = new Uint32Array(count);
  let base = 0,
    at = 0;
  for (const [g, m] of list) {
    const { position: a, normal: b } = g.attributes,
      n = g.index ? g.index.count : a.count,
      flip = m && m.determinant() < 0;
    if (!m) {
      p.set(a.array, base * 3);
      nm.set(b.array, base * 3);
    } else copyPlaced(g, m, p, nm, base);
    const from = g.index?.array;
    for (let i = 0; i < n; i++) {
      const j = flip && i % 3 ? i + 3 - 2 * (i % 3) : i;
      ix[at + i] = base + (from ? from[j] : j);
    }
    base += a.count;
    at += n;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  g.setAttribute('normal', new T.BufferAttribute(nm, 3));
  g.setIndex(new T.BufferAttribute(ix, 1));
  return g;
}
