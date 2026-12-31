/**
 * Сборка одной вещи с памятью: форма зависит только от слота и качества, цвет меняется без новой лепки.
 */
import { addGlow } from '../../kit/glow.js';
import { T } from '../../kit/three.js';
import { palette } from './palette.js';

const made = new Map(),
  LIMIT = 60;

const SIZES = { position: 3, normal: 3, color: 3, uv: 2 };

/* Склеить сетки одного материала: места уже в координатах героя, поэтому массивы просто копируются */
function concat(list, m) {
  const keys = Object.keys(SIZES).filter(k => (k !== 'color' || m.vertexColors) && (k !== 'uv' || m.map)),
    count = list.reduce((s, g) => s + g.attributes.position.count, 0),
    ix = new Uint32Array(list.reduce((s, g) => s + (g.index?.count ?? g.attributes.position.count), 0)),
    out = new T.BufferGeometry(),
    data = keys.map(k => (k === 'color' ? new Float32Array(count * 3).fill(1) : new Float32Array(count * SIZES[k])));
  let a = 0,
    b = 0;
  for (const g of list) {
    keys.forEach((k, i) => g.attributes[k] && data[i].set(g.attributes[k].array, a * SIZES[k]));
    const n = g.attributes.position.count,
      from = g.index?.array,
      size = from ? from.length : n;
    for (let i = 0; i < size; i++) ix[b + i] = a + (from ? from[i] : i);
    a += n;
    b += size;
  }
  keys.forEach((k, i) => out.setAttribute(k, new T.BufferAttribute(data[i], SIZES[k])));
  return out.setIndex(new T.BufferAttribute(ix, 1));
}

/* Построить форму: сетки по ключам палитры и список extras - сияние и подвижные детали, они без памяти */
function* shapeOf(builders, m) {
  const raw = new T.Group(),
    extras = [],
    x = {
      extra: f => extras.push(f),
      glow: (size, power, at) => extras.push((to, p) => addGlow(p.gem.color, size, power, at, to)),
    },
    names = new Map(Object.entries(m).map(([k, v]) => [v, k]));
  for (const build of builders) {
    build(raw, m, x);
    yield;
  }
  const sets = new Map();
  for (const { material, geometry } of raw.children) sets.has(material) ? sets.get(material).push(geometry) : sets.set(material, [geometry]);
  return { extras, parts: [...sets].map(([mat, list]) => [names.get(mat), concat(list, mat)]) };
}

/* Группа вещи: slot - имя, item - { q, accent }, tick - список анимаций героя. Делает паузу после каждой детали */
export function* buildSlot(slot, builders, item, u, tick) {
  const m = palette(item, u),
    key = slot + item.q,
    to = new T.Group(),
    shape = made.get(key) || (yield* shapeOf(builders, m));
  /* Недавние формы стоят в конце, лишние старые выбывают */
  made.delete(key);
  made.set(key, shape);
  if (made.size > LIMIT) made.delete(made.keys().next().value);
  to.name = slot;
  for (const [name, geometry] of shape.parts) to.add(new T.Mesh(geometry, m[name]));
  for (const f of shape.extras) f(to, m, tick);
  return to;
}
