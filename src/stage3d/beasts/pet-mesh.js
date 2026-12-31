/**
 * Куски шкуры питомца и их склейка в одну сетку.
 * Кусок: { pos, nor, col, skin, ix } - обычные массивы, цвет линейный. Цвета вершин описаны в pet-coat.js.
 */
import { T } from '../kit/three.js';
import { openness } from './pet-forms.js';

/* Цвет '#rrggbb' в линейные числа, k - яркость */
export const rgb = (h, k = 1) => {
  const c = new T.Color(h);
  return [c.r * k, c.g * k, c.b * k];
};
export const mix = (a, b, t) => {
  const s = Math.max(0, Math.min(1, t));
  return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s];
};
export const step = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/* Свечение: цвет с яркостью поверх единицы */
export const glow = (h, k) => rgb(h, k).map(v => 1 + v);

/* Плавные пятна окраса, от -1 до 1 */
export const spots = (x, y, z) =>
  Math.sin(x * 9.1 + Math.sin(z * 7.3) * 1.7) * Math.sin(y * 11.3 + Math.sin(x * 6.1) * 1.3) * Math.sin(z * 8.7 + y * 3.1);

/* Одинаковые случайные числа при каждой постройке */
export const dice = (s = 1) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const FUR = [0.88, 0, 1, 0];
export const BARE = [0.6, 0, 0, 0];

/* Покрасить форму: paint(p, n) -> цвет, skin - четыре числа или функция (p, n). f - функция лепки для теней в складках */
export function paint(geo, color, skin = FUR, f = null) {
  if (!geo.attributes.normal) geo.computeVertexNormals();
  const pos = geo.attributes.position.array,
    nor = geo.attributes.normal.array,
    n = pos.length,
    col = new Float32Array(n),
    sk = new Float32Array((n / 3) * 4);
  for (let i = 0, j = 0; i < n; i += 3, j += 4) {
    const p = [pos[i], pos[i + 1], pos[i + 2]],
      m = [nor[i], nor[i + 1], nor[i + 2]],
      a = f ? 0.3 + 0.7 * openness(f, p[0], p[1], p[2], m[0], m[1], m[2]) : 1,
      c = typeof color === 'function' ? color(p, m) : color,
      s = typeof skin === 'function' ? skin(p, m) : skin;
    for (let q = 0; q < 3; q++) col[i + q] = c[q] * a;
    for (let q = 0; q < 4; q++) sk[j + q] = s[q];
  }
  return { pos, nor, col, skin: sk, ix: geo.index ? geo.index.array : Uint32Array.from({ length: n / 3 }, (_, i) => i) };
}

/* Поставить форму на место: at - точка, turn - углы Эйлера, size - размер */
export function put(geo, at = [0, 0, 0], turn = [0, 0, 0], size = 1) {
  const s = Array.isArray(size) ? size : [size, size, size];
  return geo.applyMatrix4(
    new T.Matrix4().compose(new T.Vector3(...at), new T.Quaternion().setFromEuler(new T.Euler(...turn)), new T.Vector3(...s)),
  );
}

/* Повернуть ось z формы вдоль dir и поставить в точку at */
export function aim(geo, at, dir, size = 1) {
  const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(...dir).normalize()),
    s = Array.isArray(size) ? size : [size, size, size];
  return geo.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...at), q, new T.Vector3(...s)));
}

/* Граненый вид: у каждой грани своя нормаль */
export const facet = geo => {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals();
  return g;
};

/* Форма по спискам точек и граней */
export function raw(pos, ix) {
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}

/* Склеить куски в одну форму */
export function assemble(parts) {
  const list = parts.flat(Infinity).filter(Boolean),
    count = list.reduce((s, p) => s + p.pos.length / 3, 0),
    size = list.reduce((s, p) => s + p.ix.length, 0),
    pos = new Float32Array(count * 3),
    nor = new Float32Array(count * 3),
    col = new Float32Array(count * 3),
    skin = new Float32Array(count * 4),
    ix = new Uint32Array(size);
  let a = 0,
    b = 0;
  for (const p of list) {
    pos.set(p.pos, a * 3);
    nor.set(p.nor, a * 3);
    col.set(p.col, a * 3);
    skin.set(p.skin, a * 4);
    for (let i = 0; i < p.ix.length; i++) ix[b + i] = p.ix[i] + a;
    a += p.pos.length / 3;
    b += p.ix.length;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.BufferAttribute(nor, 3));
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  g.setAttribute('skin', new T.BufferAttribute(skin, 4));
  g.setIndex(new T.BufferAttribute(ix, 1));
  return g;
}
