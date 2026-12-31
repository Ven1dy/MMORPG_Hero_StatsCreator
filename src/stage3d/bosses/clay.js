/**
 * Лепка и раскраска боссов: формы уходят в отдельный поток, раскраска идет порциями, части склеиваются в одну сетку.
 * Часть: { pos, nor, col, skin, ix, sway? } - те же массивы, что в beasts/pet-mesh.js, и свое колебание.
 */
import { shapeFrom } from '../model/sculpt.js';
import { offload } from '../model/offload.js';
import { strandSteps } from '../beasts/pet-fur.js';
import { T } from '../kit/three.js';
import { hideMaterial, hideShadow } from './hide.js';

/* Вылепить формы: box - границы, h - шаг сетки */
export const clay = async (forms, box, h) => shapeFrom(await offload('forms', { forms: forms.flat(Infinity), box, h }));

/* Насколько точка открыта: 0 - щель. reach - на каких расстояниях искать соседние части тела */
const open = (f, p, n, reach) => {
  let s = 0;
  for (const d of reach) s += Math.max(0, Math.min(1, f(p[0] + n[0] * d, p[1] + n[1] * d, p[2] + n[2] * d) / d));
  return s / reach.length;
};

/* Через столько вершин проверяется, не пора ли сделать паузу: сами паузы отмеряет rest() из index.js */
const PORTION = 400;

/* Покрасить форму: color(p, n, i) и skin(p, n, i) - функции или готовые значения, i - номер вершины, f - функция лепки для теней в складках */
export async function tint(geo, color, skin, f, rest, reach = [0.08, 0.22, 0.5]) {
  const pos = geo.attributes.position.array,
    nor = geo.attributes.normal.array,
    col = new Float32Array(pos.length),
    sk = new Float32Array((pos.length / 3) * 4);
  for (let i = 0, j = 0; i < pos.length; i += 3, j += 4) {
    if (i && i % (PORTION * 3) === 0) await rest();
    const p = [pos[i], pos[i + 1], pos[i + 2]],
      n = [nor[i], nor[i + 1], nor[i + 2]],
      a = f ? 0.16 + 0.84 * open(f, p, n, reach) : 1,
      c = typeof color === 'function' ? color(p, n, i / 3) : color;
    /* свечение складки не гасят */
    for (let q = 0; q < 3; q++) col[i + q] = Math.max(...c) > 1 ? c[q] : c[q] * a;
    sk.set(typeof skin === 'function' ? skin(p, n, i / 3) : skin, j);
  }
  return { pos, nor, col, skin: sk, ix: geo.index.array };
}

/* Копия части на новом месте: at - точка, turn - углы Эйлера, size - размер. Отражение - отрицательный размер */
export function move(part, at, turn = [0, 0, 0], size = 1) {
  if (Array.isArray(part)) return part.flat(Infinity).map(p => move(p, at, turn, size));
  const s = Array.isArray(size) ? size : [size, size, size],
    m = new T.Matrix4().compose(new T.Vector3(...at), new T.Quaternion().setFromEuler(new T.Euler(...turn, 'YXZ')), new T.Vector3(...s)),
    g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(Float32Array.from(part.pos), 3));
  g.setAttribute('normal', new T.BufferAttribute(Float32Array.from(part.nor), 3));
  g.applyMatrix4(m);
  const ix = Array.from(part.ix);
  if (m.determinant() < 0) ix.reverse();
  return { ...part, pos: g.attributes.position.array, nor: g.attributes.normal.array, ix };
}

/* Точка из местных координат части на место из move() */
export const place = (p, { at, turn = [0, 0, 0], size = 1 }) =>
  new T.Vector3(...p)
    .multiplyScalar(size)
    .applyEuler(new T.Euler(...turn, 'YXZ'))
    .add(new T.Vector3(...at))
    .toArray();

/* Изогнуть часть вдоль оси z: bend(z) - [сдвиг по x, поворот вокруг вертикали] */
export function warp(part, bend) {
  const pos = Float32Array.from(part.pos),
    nor = Float32Array.from(part.nor);
  for (let i = 0; i < pos.length; i += 3) {
    const [x, a] = bend(pos[i + 2]),
      [c, s] = [Math.cos(a), Math.sin(a)];
    [nor[i], nor[i + 2]] = [nor[i] * c + nor[i + 2] * s, nor[i + 2] * c - nor[i] * s];
    pos[i] += x;
  }
  return { ...part, pos, nor };
}

/* Чешуя и шерсть поверх шкуры: strandSteps() из beasts/pet-fur.js с паузами */
export async function cover(skin, look, rest) {
  const work = strandSteps(skin, look);
  for (;;) {
    const { done, value } = work.next();
    if (done) return value;
    await rest();
  }
}

const STILL = () => [0, 0, 0, 0];

/* Склеить части в сетку. motion(p, n) - колебание вершины: [x, y, z, фаза]. part.sway важнее общего */
export async function cast(parts, look, motion, rest) {
  const list = parts.flat(Infinity).filter(Boolean),
    count = list.reduce((s, p) => s + p.pos.length / 3, 0),
    make = n => new Float32Array(count * n),
    [pos, nor, col, heat, skin, sway] = [make(3), make(3), make(3), make(3), make(4), make(4)],
    ix = new Uint32Array(list.reduce((s, p) => s + p.ix.length, 0));
  let a = 0,
    b = 0;
  for (const p of list) {
    pos.set(p.pos, a * 3);
    nor.set(p.nor, a * 3);
    /* цвет ярче единицы - свечение, оно хранится отдельно от обычного цвета */
    for (let i = 0; i < p.col.length; i += 3) {
      const lit = Math.max(p.col[i], p.col[i + 1], p.col[i + 2]) > 1;
      for (let q = 0; q < 3; q++) lit ? (heat[a * 3 + i + q] = Math.max(0, p.col[i + q] - 1)) : (col[a * 3 + i + q] = p.col[i + q]);
    }
    skin.set(p.skin, a * 4);
    const f = p.sway ?? motion ?? STILL;
    for (let i = 0; i < p.pos.length; i += 3) {
      if (i % (PORTION * 3) === 0) await rest();
      sway.set(f([p.pos[i], p.pos[i + 1], p.pos[i + 2]], [p.nor[i], p.nor[i + 1], p.nor[i + 2]]), (a + i / 3) * 4);
    }
    for (let i = 0; i < p.ix.length; i++) ix[b + i] = p.ix[i] + a;
    a += p.pos.length / 3;
    b += p.ix.length;
  }
  const g = new T.BufferGeometry();
  Object.entries({ position: [pos, 3], normal: [nor, 3], color: [col, 3], heat: [heat, 3], skin: [skin, 4], sway: [sway, 4] }).forEach(([k, [x, n]]) => g.setAttribute(k, new T.BufferAttribute(x, n)));
  g.setIndex(new T.BufferAttribute(ix, 1));
  const mesh = new T.Mesh(g, hideMaterial(look));
  mesh.customDepthMaterial = hideShadow();
  return mesh;
}

/* Земля вокруг ног: сцена просмотра подбирает кадр и помост по телу, без нее */
export function ground(mesh) {
  mesh.userData.fx = 1;
  mesh.name = 'ground';
  return mesh;
}
